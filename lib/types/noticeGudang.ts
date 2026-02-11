export interface SuratJalan {
    id: string;
    name: string;
}

export interface Permasalahan {
    id: string;
    name: string;
}

export interface NoticeGudangFormOptions {
    suratJalan: SuratJalan[];
    permasalahan: Permasalahan[];
}

export const DEFAULT_FORM_OPTIONS: NoticeGudangFormOptions = {
  suratJalan: [
    { id: "1", name: "ABC-001" },
    { id: "2", name: "ABC-002" },
    { id: "3", name: "XYZ-999" },
  ],
  permasalahan: [
    { id: "1", name: "Tidak Sesuai" },
    { id: "2", name: "Rusak" },
    { id: "3", name: "Lainnya" },
  ],
};

export interface NoticeGudangItem {
    noSuratJalan: string;
    permasalahan: string;
    notes: string;
}

export type NoticeGudangSubmitData = NoticeGudangItem;
