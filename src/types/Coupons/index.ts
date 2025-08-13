export interface ICoupons {
  _id?: string;
  name: string;
  description?: string;
  code?: string;
  discount?: {
    discountType?: string;
    percentage?: number;
    amountFixed?: number;
  };
}
