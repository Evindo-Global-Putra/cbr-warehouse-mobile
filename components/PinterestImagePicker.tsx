import { Ionicons } from '@expo/vector-icons';
import * as MediaLibrary from 'expo-media-library';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Image,
  Modal,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');
const GRID_SPACING = 2;
const NUM_COLUMNS = 4;
const ITEM_SIZE = (width - (GRID_SPACING * (NUM_COLUMNS - 1))) / NUM_COLUMNS;

interface PinterestImagePickerProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (uri: string) => void;
}

interface AlbumWithThumbnail extends MediaLibrary.Album {
  thumbnailUri?: string;
}

export function PinterestImagePicker({ visible, onClose, onSelect }: PinterestImagePickerProps) {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [assets, setAssets] = useState<MediaLibrary.Asset[]>([]);
  const [selectedAsset, setSelectedAsset] = useState<MediaLibrary.Asset | null>(null);
  const [albums, setAlbums] = useState<AlbumWithThumbnail[]>([]);
  const [totalAssetCount, setTotalAssetCount] = useState(0);
  const [allPhotosThumbnailUri, setAllPhotosThumbnailUri] = useState<string | undefined>(undefined);
  const [selectedAlbum, setSelectedAlbum] = useState<AlbumWithThumbnail | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'albumList'>('grid');
  
  const [after, setAfter] = useState<MediaLibrary.AssetRef | undefined>(undefined);
  const [hasNextPage, setHasNextPage] = useState(true);
  const [loading, setLoading] = useState(false);
  
  // Track request versions to prevent race conditions and freezes
  const requestVersion = useRef(0);

  useEffect(() => {
    (async () => {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      setHasPermission(status === 'granted');
      if (status === 'granted') {
        loadInitialData();
      }
    })();
  }, []);

  const loadInitialData = async () => {
    // Priority 1: Load the main photo grid immediately
    loadAssets(true);
    // Priority 2: Load gallery stats and thumbnails
    loadTotalCount();
    // Priority 3: Load the folder list in the background
    loadAlbums();
  };

  const loadTotalCount = async () => {
    try {
      const { totalCount, assets } = await MediaLibrary.getAssetsAsync({ 
        first: 1, 
        mediaType: ['photo', 'video'],
        sortBy: ['creationTime']
      });
      setTotalAssetCount(totalCount);
      setAllPhotosThumbnailUri(assets[0]?.uri);
    } catch (error) {
      console.error('Error loading gallery info:', error);
    }
  };

  const loadAlbums = async () => {
    try {
      const fetchedAlbums = await MediaLibrary.getAlbumsAsync({ includeSmartAlbums: true });
      const validAlbums = fetchedAlbums.filter(a => a.assetCount > 0);
      
      // Set albums immediately without thumbnails first for speed
      setAlbums(validAlbums as AlbumWithThumbnail[]);

      // Then fetch thumbnails in parallel blocks to avoid UI freeze
      const albumsWithThumbs: AlbumWithThumbnail[] = await Promise.all(
        validAlbums.map(async (album) => {
          try {
            const { assets } = await MediaLibrary.getAssetsAsync({
              album: album.id,
              first: 1,
              mediaType: ['photo', 'video'],
              sortBy: ['creationTime'],
            });
            return { ...album, thumbnailUri: assets[0]?.uri };
          } catch {
            return album;
          }
        })
      );
      
      setAlbums(albumsWithThumbs);
    } catch (error) {
      console.error('Error loading albums:', error);
    }
  };

  const loadAssets = async (firstLoad = true, albumId?: string | null) => {
    if (!firstLoad && (loading || !hasNextPage)) return;
    
    const currentVersion = ++requestVersion.current;
    setLoading(true);

    try {
      const fetchParams: MediaLibrary.AssetsOptions = {
        first: 40,
        after: firstLoad ? undefined : after,
        mediaType: ['photo', 'video'], // Show both to match Pinterest and folder counts
        sortBy: ['creationTime'],
      };

      let targetAlbumId: string | undefined = undefined;
      if (firstLoad) {
        targetAlbumId = albumId === null ? undefined : (albumId || undefined);
      } else {
        targetAlbumId = selectedAlbum?.id;
      }

      if (targetAlbumId) {
        fetchParams.album = targetAlbumId;
      }

      const result = await MediaLibrary.getAssetsAsync(fetchParams);

      if (currentVersion !== requestVersion.current) return;

      const { assets: newAssets, endCursor, hasNextPage: nextPage } = result;

      if (firstLoad) {
        setAssets(newAssets);
        // Better UX: Always try to select the first asset if switching folders
        if (newAssets.length > 0) {
          setSelectedAsset(newAssets[0]);
        } else {
          setSelectedAsset(null);
        }
      } else {
        setAssets(prev => {
          const existingIds = new Set(prev.map(a => a.id));
          const uniqueNew = newAssets.filter(a => !existingIds.has(a.id));
          return [...prev, ...uniqueNew];
        });
      }
      
      setAfter(endCursor);
      setHasNextPage(nextPage);
    } catch (error) {
      console.error('Error loading assets:', error);
    } finally {
      if (currentVersion === requestVersion.current) {
        setLoading(false);
      }
    }
  };

  const handleSelectAlbum = (album: AlbumWithThumbnail | null) => {
    setSelectedAlbum(album);
    setAssets([]); 
    setSelectedAsset(null); // Clear preview immediately to avoid "stale data" appearance
    setViewMode('grid');
    setAfter(undefined);
    setHasNextPage(true);
    loadAssets(true, album ? album.id : null);
  };

  const handleDone = () => {
    if (selectedAsset) {
      onSelect(selectedAsset.uri);
      onClose();
    }
  };

  const renderPhotoItem = useCallback(({ item, index }: { item: MediaLibrary.Asset; index: number }) => {
    const isSelected = selectedAsset?.id === item.id;
    return (
      <TouchableOpacity
        onPress={() => setSelectedAsset(item)}
        activeOpacity={0.8}
        style={{
          width: ITEM_SIZE,
          height: ITEM_SIZE,
          marginBottom: GRID_SPACING,
          marginRight: GRID_SPACING,
          position: 'relative'
        }}
      >
        <Image
          source={{ uri: item.uri }}
          className={`w-full h-full ${isSelected ? 'opacity-60' : 'opacity-100'}`}
        />
        {isSelected && (
          <View className="absolute inset-0 bg-white/30 items-center justify-center">
            <View className="w-5 h-5 rounded-full bg-red-500 border-2 border-white items-center justify-center">
              <Ionicons name="checkmark" size={12} color="white" />
            </View>
          </View>
        )}
      </TouchableOpacity>
    );
  }, [selectedAsset]);

  const renderAlbumItem = ({ item }: { item: AlbumWithThumbnail | null }) => {
    const title = item ? item.title : 'Semua foto';
    const count = item ? item.assetCount : totalAssetCount;
    const uri = item ? item.thumbnailUri : allPhotosThumbnailUri;

    return (
      <TouchableOpacity
        className="flex-row items-center mb-5"
        onPress={() => handleSelectAlbum(item)}
      >
        <View className="w-20 h-20 rounded-lg overflow-hidden bg-gray-100">
          {uri ? (
            <Image source={{ uri }} className="w-full h-full" />
          ) : (
            <View className="w-full h-full bg-gray-200" />
          )}
        </View>
        <View className="ml-4">
          <Text className="text-[17px] font-semibold text-black">{title}</Text>
          <Text className="text-sm text-gray-500 mt-0.5">{count}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  const gridHeader = useMemo(() => (
    <View 
      className="bg-gray-100 mb-0.5"
      style={{ width: width, height: width }}
    >
      {selectedAsset ? (
        <Image
          source={{ uri: selectedAsset.uri }}
          className="w-full h-full"
          resizeMode="cover"
        />
      ) : (
        <View className="w-full h-full items-center justify-center">
          <ActivityIndicator color="#EF4444" />
        </View>
      )}
    </View>
  ), [selectedAsset]);

  if (hasPermission === false) {
    return (
      <Modal visible={visible} animationType="slide">
        <SafeAreaView className="flex-1 bg-white">
          <Text className="text-center mt-24 text-base text-gray-500">Permission to access gallery was denied.</Text>
          <TouchableOpacity onPress={onClose} className="self-center mt-5 p-2.5 bg-gray-200 rounded">
            <Text>Close</Text>
          </TouchableOpacity>
        </SafeAreaView>
      </Modal>
    );
  }

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="fullScreen">
      <View className="flex-1 bg-white">
        <SafeAreaView edges={['top']} className="bg-white z-10">
          <View className="flex-row items-center justify-between px-4 py-2.5 h-[60px]">
            <TouchableOpacity 
              onPress={viewMode === 'albumList' ? () => setViewMode('grid') : onClose} 
              className="min-w-[40px] items-center justify-center"
            >
              <Ionicons name={viewMode === 'albumList' ? "chevron-back" : "close"} size={28} color="black" />
            </TouchableOpacity>
            
            <TouchableOpacity 
              className="flex-1 flex-row items-center justify-center"
              onPress={() => setViewMode(viewMode === 'grid' ? 'albumList' : 'grid')}
            >
              <Text className="text-lg font-semibold text-black mr-1">
                {viewMode === 'albumList' ? 'Pilih folder' : (selectedAlbum?.title || 'Semua foto')}
              </Text>
              <Ionicons name={viewMode === 'albumList' ? "chevron-up" : "chevron-down"} size={20} color="black" />
            </TouchableOpacity>

            <View className="min-w-[40px] items-center justify-center">
              {viewMode === 'grid' && (
                <TouchableOpacity 
                  onPress={handleDone} 
                  className="bg-red-500 px-5 py-2 rounded-full"
                  activeOpacity={0.8}
                >
                  <Text className="text-white font-bold text-base">Selesai</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </SafeAreaView>

        {viewMode === 'grid' ? (
          <FlatList
            key="photo-grid"
            data={assets}
            renderItem={renderPhotoItem}
            keyExtractor={item => item.id}
            numColumns={NUM_COLUMNS}
            ListHeaderComponent={gridHeader}
            ListEmptyComponent={loading && assets.length === 0 ? (
              <View className="flex-1 items-center justify-center mt-24">
                <ActivityIndicator size="large" color="#EF4444" />
              </View>
            ) : null}
            onEndReached={() => loadAssets(false)}
            onEndReachedThreshold={0.5}
            contentContainerClassName="pb-10"
            showsVerticalScrollIndicator={false}
            ListFooterComponent={loading && assets.length > 0 ? <ActivityIndicator className="p-5" color="#EF4444" /> : null}
          />
        ) : (
          <FlatList
            key="album-list"
            data={[null, ...albums]} // null represents "All Photos"
            renderItem={renderAlbumItem}
            keyExtractor={(item, index) => item?.id || 'all-' + index}
            contentContainerClassName="px-4 pt-2.5"
          />
        )}
      </View>
    </Modal>
  );
}
