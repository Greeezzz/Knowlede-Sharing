export interface User {
  nama: string;
  email: string;
  password: string;
  total_point: number;
}

export interface Post {
  id: number;
  judul: string;
  konten: string;
  kategori: string;
  penulis: string; // Diambil dari user.nama
  penulis_email: string; // Diambil dari user.email
  tanggal: string; // ISO date string
  ai_score: number;
}

export interface Rating {
  id: number;
  post_id: number;
  user_email: string;
  rating: number; // 1 to 5
}
