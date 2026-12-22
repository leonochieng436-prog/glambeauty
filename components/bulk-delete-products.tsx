"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { deleteProducts } from "@/app/admin/actions";

export function SelectAllProducts() {
  const [selection, setSelection] = useState<"none" | "some" | "all">("none");
  const checkboxRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function updateSelection() {
      const checkboxes = document.querySelectorAll<HTMLInputElement>(
        'input[name="productSlugs"][form="bulk-delete-products"]'
      );
      const selected = Array.from(checkboxes).filter(checkbox => checkbox.checked).length;
      setSelection(selected === 0 ? "none" : selected === checkboxes.length ? "all" : "some");
    }

    document.addEventListener("change", updateSelection);
    return () => document.removeEventListener("change", updateSelection);
  }, []);

  useEffect(() => {
    if (checkboxRef.current) checkboxRef.current.indeterminate = selection === "some";
  }, [selection]);

  function toggleAll(checked: boolean) {
    document.querySelectorAll<HTMLInputElement>(
      'input[name="productSlugs"][form="bulk-delete-products"]'
    ).forEach(checkbox => { checkbox.checked = checked; });
    setSelection(checked ? "all" : "none");
  }

  return <input
    ref={checkboxRef}
    className="admin-product-select"
    type="checkbox"
    checked={selection === "all"}
    onChange={event => toggleAll(event.currentTarget.checked)}
    aria-label="Select all products"
  />;
}

export function BulkDeleteProducts({ query }: { query: string }) {
  function confirmDeletion(event: FormEvent<HTMLFormElement>) {
    const count = new FormData(event.currentTarget).getAll("productSlugs").length;
    if (count === 0) {
      event.preventDefault();
      window.alert("Select at least one product to delete.");
      return;
    }
    if (!window.confirm(`Permanently delete ${count} selected product${count === 1 ? "" : "s"}? This cannot be undone.`)) {
      event.preventDefault();
    }
  }

  return <form id="bulk-delete-products" action={deleteProducts} onSubmit={confirmDeletion} className="admin-bulk-delete">
    <input type="hidden" name="q" value={query}/>
    <button type="submit" className="admin-danger">Delete selected</button>
  </form>;
}
