"use client";

import { useState, type FormEvent } from "react";

type ImportResult = { imported?: number; errors?: string[]; error?: string };

export function ProductCsvImport() {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<string[]>([]);

  async function importProducts(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) {
      setMessage("Choose a CSV or Excel file first.");
      return;
    }
    setBusy(true);
    setMessage("");
    setErrors([]);
    try {
      const form = new FormData();
      form.set("file", file);
      const response = await fetch("/api/admin/products/import", { method: "POST", body: form });
      const result = await response.json() as ImportResult;
      if (!response.ok) throw new Error(result.error || "Product import failed.");
      setMessage(`${result.imported ?? 0} product${result.imported === 1 ? "" : "s"} imported or updated.`);
      setErrors(result.errors ?? []);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Product import failed.");
    } finally {
      setBusy(false);
    }
  }

  return <section className="admin-panel admin-product-import">
    <div className="admin-panel-heading">
      <div><p>CATALOG TOOLS</p><h2>Import multiple products</h2></div>
      <a className="admin-secondary" href="/admin/export?entity=product-template">Download CSV template ↓</a>
    </div>
    <p>Upload up to 500 products per CSV or Excel workbook (.xlsx, 2 MB maximum). Excel imports use the first worksheet. Matching slugs update existing listings; new slugs create products.</p>
    <form onSubmit={event => { void importProducts(event); }}>
      <label>Product file (CSV or Excel)
        <input className="field" type="file" accept=".csv,text/csv,.xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" onChange={event => {
          setFile(event.target.files?.[0] ?? null);
          setMessage("");
          setErrors([]);
        }}/>
      </label>
      <button className="admin-primary" type="submit" disabled={busy}>{busy ? "Importing…" : "Import products"}</button>
    </form>
    <p className="admin-import-message" role="status" aria-live="polite">{message}</p>
    {errors.length > 0 && <ul className="admin-import-errors">{errors.map((error, index) => <li key={`${index}-${error}`}>{error}</li>)}</ul>}
  </section>;
}
