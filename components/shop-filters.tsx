"use client";

import { useState } from "react";

type FilterCategory={name:string;count:number;value:string};
type FilterSubcategory={name:string;count:number;value:string};
type FilterState={q:string;category:string;subcategory:string;brand:string;availability:string;collection:string;sort:string;min:number|string;max:number|string};

export function ShopFilters({categories,subcategories,brands,state}:{categories:FilterCategory[];subcategories:FilterSubcategory[];brands:string[];state:FilterState}) {
  const [open,setOpen]=useState(false);
  const activeCount=[state.q,state.category,state.subcategory,state.brand,state.availability,state.collection,state.min!==""?state.min:"",state.max!==""?state.max:""].filter(Boolean).length;

  const form=(mobile=false)=><form action="/shop" className={mobile?"shop-filter-form shop-filter-form-mobile":"shop-filter-form"}>
    {state.sort&&<input type="hidden" name="sort" value={state.sort}/>}
    <div className="shop-filter-search">
      <label htmlFor={mobile?"shop-mobile-search":"shop-search"}>Search</label>
      <input id={mobile?"shop-mobile-search":"shop-search"} name="q" defaultValue={state.q} placeholder="Search products"/>
    </div>
    <fieldset>
      <legend>Category</legend>
      <label><input type="radio" name="category" value="" defaultChecked={!state.category}/>All products</label>
      {categories.map(category=><label key={category.value}><input type="radio" name="category" value={category.value} defaultChecked={state.category===category.value}/><span>{category.name}</span><small>{category.count}</small></label>)}
    </fieldset>
    {subcategories.length>0&&<fieldset>
      <legend>Subcategory</legend>
      <label><input type="radio" name="subcategory" value="" defaultChecked={!state.subcategory}/>All {state.category?state.category.toLowerCase():""} subcategories</label>
      {subcategories.map(subcategory=><label key={subcategory.value}><input type="radio" name="subcategory" value={subcategory.value} defaultChecked={state.subcategory===subcategory.value}/><span>{subcategory.name}</span><small>{subcategory.count}</small></label>)}
    </fieldset>}
    <fieldset>
      <legend>Price range</legend>
      <div className="shop-price-range"><label><span>Min</span><input name="min" type="number" min="0" defaultValue={state.min} placeholder="KES"/></label><label><span>Max</span><input name="max" type="number" min="0" defaultValue={state.max} placeholder="KES"/></label></div>
    </fieldset>
    <fieldset>
      <legend>Brand</legend>
      <select name="brand" defaultValue={state.brand} aria-label="Brand"><option value="">All brands</option>{brands.map(brand=><option key={brand} value={brand}>{brand}</option>)}</select>
    </fieldset>
    <fieldset>
      <legend>Availability</legend>
      <label><input type="radio" name="availability" value="" defaultChecked={!state.availability}/>All products</label>
      <label><input type="radio" name="availability" value="in" defaultChecked={state.availability==="in"}/>In stock</label>
      <label><input type="radio" name="availability" value="out" defaultChecked={state.availability==="out"}/>Out of stock</label>
    </fieldset>
    <fieldset>
      <legend>Special collections</legend>
      <label><input type="radio" name="collection" value="" defaultChecked={!state.collection}/>All collections</label>
      <label><input type="radio" name="collection" value="best" defaultChecked={state.collection==="best"}/>Best sellers</label>
      <label><input type="radio" name="collection" value="new" defaultChecked={state.collection==="new"}/>New arrivals</label>
      <label><input type="radio" name="collection" value="sale" defaultChecked={state.collection==="sale"}/>On sale</label>
    </fieldset>
    <div className={mobile?"shop-filter-actions mobile":"shop-filter-actions"}>
      <button type="submit" className="button button-dark">Apply filters</button>
      <a href="/shop">Clear all</a>
    </div>
  </form>;

  return <>
    <aside className="shop-sidebar" aria-label="Product filters">{form(false)}</aside>
    <button className="shop-mobile-filter" type="button" onClick={()=>setOpen(true)} aria-haspopup="dialog" aria-expanded={open}>
      <span>Filters</span>{activeCount>0&&<b>{activeCount}</b>}
    </button>
    {open&&<div className="shop-filter-backdrop" role="presentation" onMouseDown={()=>setOpen(false)}>
      <aside className="shop-filter-drawer" role="dialog" aria-modal="true" aria-label="Product filters" onMouseDown={event=>event.stopPropagation()}>
        <div className="shop-filter-drawer-heading"><h2>Filters{activeCount>0&&<span> ({activeCount})</span>}</h2><button type="button" onClick={()=>setOpen(false)} aria-label="Close filters">×</button></div>
        {form(true)}
      </aside>
    </div>}
  </>;
}
