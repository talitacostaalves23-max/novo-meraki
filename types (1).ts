export enum InfluencerStatus {
  Active = 'Active',
  Pending = 'Pending', // Hasn't posted yet
  Alert = 'Alert', // Past deadline (10 days)
  Completed = 'Completed'
}

export enum DeliveryStatus {
  Pendente = 'Pendente',
  Separacao = 'Em Separação',
  Enviado = 'Enviado',
  Entregue = 'Entregue'
}

export enum Platform {
  Instagram = 'Instagram',
  TikTok = 'TikTok'
}

export interface Address {
  cep: string;
  street: string;
  number: string;
  neighborhood: string;
  city: string;
  state: string;
  complement?: string;
}

export interface Post {
  id: string;
  platform: Platform;
  type: 'Feed' | 'Story' | 'Reel';
  link: string;
  date: string;
  likes: number;
  comments: number;
  views?: number; // Novo campo para visualizações (Stories/Reels)
  thumbnail?: string;
}

export interface Influencer {
  id: string;
  name: string;
  handle: string; // @username
  platform: Platform;
  followers: number;
  profileImage: string;
  phone: string; // For WhatsApp
  productReceivedDate: string;
  status: InfluencerStatus;
  posts: Post[];
  goals: {
    storiesPerWeek: number;
    feedPerWeek: number;
  };
  // Novos campos administrativos
  address?: Address;
  selectedProducts?: string[];
  notes?: string;
  deliveryStatus?: DeliveryStatus;
  isArchived?: boolean; // Se true, está na lixeira/base de recuperação
}

export interface MockMetaConfig {
  appId: string;
  appSecret: string;
  accessToken: string;
}