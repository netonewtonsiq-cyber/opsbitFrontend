export interface IPlans {
  _id?: string;
  name?: string;
  description?: string;
  price?: {
    usd?: {
      oldPrice?: number;
      price?: number;
    };
    sats?: {
      oldPrice?: number;
      price?: number;
    };
  };
  uiOptions?: {
    isPopular?: boolean;
    order?: number;
  };
}
