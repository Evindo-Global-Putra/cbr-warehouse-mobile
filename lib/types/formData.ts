export interface FormData {
  id:string;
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

export type Step = 1 | 2 | 3 | 4 | 5 | 6 | 7;