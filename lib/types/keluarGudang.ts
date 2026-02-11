export interface AlasanPemindahan {
  id: string;
  name: string;
}

export interface LokasiPindah {
  id: string;
  name: string;
}

export interface ScannedItem{
  tipeMotor: string;
  warna: string;
  noRangka: string;
  noMesin: string;
}

export type StepKeluarGudang = 1 | 2 | 3;

export interface ScannedItemKeluarGudang {
  tipeMotor: string;
  warna: string;
  noRangka: string;
  noMesin: string;
}

export interface FormDataKeluarGudang {
  alasanPemindahan: string;
  lokasiPindah: string;
  items: ScannedItemKeluarGudang[];
}

export interface KeluarGudangFormOptions {
  alasanPemindahan: AlasanPemindahan[];
  lokasiPindah: LokasiPindah[];
}

export const DEFAULT_FORM_OPTIONS: KeluarGudangFormOptions = {
  alasanPemindahan: [
    { id: "1", name: "Kekurangan Stok" },
    { id: "2", name: "Alasan 2" },
    { id: "3", name: "Alasan 3" },
  ],
  lokasiPindah: [
    { id: "1", name: "Gudang Jakarta" },
    { id: "2", name: "Gudang Surabaya" },
  ],
};

export interface KeluarGudangItem {
  alasanPemindahan: string;
  lokasiPindah: string;
  items: ScannedItem[];
}

export interface KeluarGudangSubmitData {
  data:{
    items: KeluarGudangItem[];
  }
}