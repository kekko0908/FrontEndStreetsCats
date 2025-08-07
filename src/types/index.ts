export interface Post {
  id: string;
  title: string;
  description: string;
  photoUrl: string;
  location: {
    lat: number;
    lng: number;
    address?: string;
  };
  createdAt: Date;
  userId: string;
    username: string;
}
export interface PostApiResponse {
  id: number;
  title: string;
  description: string;
  latitude: number;
  longitude: number;
  image_url: string;
  address: string;
  created_at: string;
  utente: {
    id: number;
    username: string;
  };
}



export interface PostComment {
  id: string;
  username: string;
  content: string;
  created_at: Date;
}



export interface User {
  id: string;
  username: string;
  email: string;
}

export interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
}

