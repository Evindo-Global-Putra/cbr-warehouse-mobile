import { DEFAULT_FORM_OPTIONS, EntryGudangFormOptions, EntryGudangSubmitData } from "@/lib/types/entryGudang";
import { api } from "./api";

export const getEntryGudangFormOptions = async (): Promise<EntryGudangFormOptions> => {
  try {
    const response = await api.get<EntryGudangFormOptions>('/entry-gudang/form-options');
    return response.data;
  } catch (error) {
    console.warn('Failed to fetch form options from API, using default data:', error);
    return DEFAULT_FORM_OPTIONS;
  }
};

export const submitEntryGudang = async (payload: EntryGudangSubmitData): Promise<any> => {
  const formData = new FormData();
  
  payload.data.items.forEach((item, index) => {
     const baseKey = `data[items][${index}]`;

    formData.append(`${baseKey}[suratJalan]`, item.suratJalan);
    formData.append(`${baseKey}[noKendaraan]`, item.noKendaraan);
    formData.append(`${baseKey}[tipeMotor]`, item.tipeMotor);
    formData.append(`${baseKey}[warna]`, item.warna);
    formData.append(`${baseKey}[noRangka]`, item.noRangka);
    formData.append(`${baseKey}[noMesin]`, item.noMesin);
    formData.append(`${baseKey}[printer]`, item.printer);
    
    const appendFile = (field: string, uri: string | null) => {
        if (uri) {
            const filename = uri.split('/').pop() || `photo_${Date.now()}.jpg`;
            const match = /\.(\w+)$/.exec(filename);
            const type = match ? `image/${match[1]}` : `image/jpeg`;
            
            formData.append(`${baseKey}[${field}]`, {
                uri,
                name: filename,
                type,
            } as any);
        }
    };

    appendFile('frontPhoto', item.frontPhoto);
    appendFile('framePhoto', item.framePhoto);
    appendFile('enginePhoto', item.enginePhoto);
    appendFile('barcodePhoto', item.barcodePhoto);
  });

  const response = await api.post('/entry-gudang/submit', formData, {
      headers: {
          'Content-Type': 'multipart/form-data',
      },
      
  });
  console.log("Response data", response.data);
  return response.data;
};
