// Interfaces for form data options
export interface SuratJalan {
  id: string;
  code: string;
}

export interface TipeMotor {
  id: string;
  name: string;
}

export interface Warna {
  id: string;
  name: string;
  code?: string;
}

export interface Printer {
  id: string;
  name: string;
}

export interface EntryGudangFormOptions {
  suratJalan: SuratJalan[];
  tipeMotor: TipeMotor[];
  warna: Warna[];
  printer: Printer[];
}

export const DEFAULT_FORM_OPTIONS: EntryGudangFormOptions = {
  suratJalan: [
    { id: "1", code: "ABC-001" },
    { id: "2", code: "ABC-002" },
    { id: "3", code: "XYZ-999" },
  ],
  tipeMotor: [
    { id: "1", name: "Yamaha NMAX" },
    { id: "2", name: "Honda Beat" },
    { id: "3", name: "Honda CBR" },
  ],
  warna: [
    { id: "1", name: "Hitam (HTM)" },
    { id: "2", name: "Merah" },
    { id: "3", name: "Putih" },
    { id: "4", name: "Biru" },
  ],
  printer: [
    { id: "1", name: "Printer A" },
    { id: "2", name: "Printer B" },
    { id: "3", name: "Office Printer" },
  ],
};

export interface EntryGudangItem {
  suratJalan: string;
  noKendaraan: string;
  frontPhoto: string | null;
  tipeMotor: string;
  warna: string;
  framePhoto: string | null;
  noRangka: string;
  enginePhoto: string | null;
  noMesin: string;
  barcodePhoto: string | null;
  printer: string;
}

export interface EntryGudangSubmitData {
  data:{
    items: EntryGudangItem[];
  }
}
