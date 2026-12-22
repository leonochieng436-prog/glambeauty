export const categories = ["Skincare","Makeup","Haircare","Body Care","Fragrances","Accessories"];
export type Product = { slug:string; name:string; brand:string; category:string; subcategory?:string|null; price:number; was?:number|null; stock:number; tone:string; isNew?:boolean; best?:boolean; about:string; use:string; image?:string|null; galleryImages?:string[]; sku?:string|null; lowStockThreshold?:number; active?:boolean };
const p = (slug:string,name:string,category:string,price:number,tone:string,about:string,use:string,extra:Partial<Product>={}):Product =>
  ({slug,name,category,price,tone,about,use,brand:"Sample Brand",stock:12,...extra});
export const products: Product[] = [
  p("gentle-cleanser","Gentle Gel Cleanser","Skincare",1450,"#9fb8ad","A light daily face cleanser.","Massage onto damp skin, then rinse.",{best:true}),
  p("matte-lipstick","Matte Lipstick, Crimson","Makeup",1200,"#B91C1C","A deep red matte lip colour.","Apply from the centre outwards.",{best:true,was:1500}),
  p("hair-oil","Nourishing Hair Oil","Haircare",1800,"#a8741a","An oil blend for dry-feeling hair.","Work a few drops through the ends.",{isNew:true}),
  p("body-butter","Shea Body Butter","Body Care",1650,"#d9c48f","A rich moisturiser for the body.","Smooth over skin after bathing.",{was:2100}),
  p("eau-de-parfum","Evening Eau de Parfum","Fragrances",4200,"#3b2635","A warm evening scent.","Spray on pulse points.",{isNew:true,stock:4}),
  p("brush-set","Makeup Brush Set","Accessories",2300,"#111111","Brushes for face and eyes.","Wash weekly with mild soap.",{best:true}),
];
export const kes = (n:number) => `KES ${n.toLocaleString("en-KE")}`;
export const delivery = (subtotal:number,fee=300,threshold=5000) => subtotal >= threshold || subtotal === 0 ? 0 : fee;
