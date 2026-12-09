"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { supabase } from "../../../lib/supabase";
import { coachSlug } from "../../../lib/slug";

// Shrinks big phone photos before upload so the public page stays fast.
async function shrinkImage(file: File): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file);
    const maxSide = 1000;
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob: Blob | null = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
    return blob && blob.size < file.size ? blob : file;
  } catch {
    return file;
  }
}

type CertRow = { title: string; issuer: string; year: string; note: string; image: string; file?: File | null };
type DetailRow = { label: string; value: string };

const emptyCert: CertRow = { title: "", issuer: "", year: "", note: "", image: "", file: null };

export default function AdminCoachesPage() {
  const [name, setName] = useState("");
  const [country, setCountry] = useState("");
  const [degree, setDegree] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [items, setItems] = useState<any[]>([]);

  const [editing, setEditing] = useState<any | null>(null);
  const [editName, setEditName] = useState("");
  const [editCountry, setEditCountry] = useState("");
  const [editDegree, setEditDegree] = useState("");
  const [editTitle, setEditTitle] = useState("");
  const [editBio, setEditBio] = useState("");
  const [editBioAr, setEditBioAr] = useState("");
  const [editCerts, setEditCerts] = useState<CertRow[]>([]);
  const [editDetails, setEditDetails] = useState<DetailRow[]>([]);
  const [editImage, setEditImage] = useState<File | null>(null);

  async function fetchData() {
    const { data } = await supabase.from("course_coaches").select("*").order("created_at", { ascending: true });
    if (data) setItems(data);
  }

  useEffect(() => { fetchData(); }, []);

  async function handleUpload(file: File, prefix = "coach") {
    setUploading(true);
    try {
      const blob = await shrinkImage(file);
      const ext = blob === file ? (file.name.split(".").pop() || "jpg") : "jpg";
      const fn = `${prefix}-${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from("news-images").upload(fn, blob, { contentType: blob.type || "image/jpeg" });
      if (error) throw error;
      return `https://bqedictvigmpxscbjboq.supabase.co/storage/v1/object/public/news-images/${fn}`;
    } catch (err: any) {
      alert("Upload error: " + (err?.message || err));
      return "";
    } finally {
      setUploading(false);
    }
  }

  async function addItem(e: React.FormEvent) {
    e.preventDefault();
    const imageUrl = selectedFile ? await handleUpload(selectedFile) : "";
    if (selectedFile && !imageUrl) return;
    const { data, error } = await supabase
      .from("course_coaches")
      .insert([{ name, country, degree, image: imageUrl }])
      .select("id")
      .single();
    if (!error && data) {
      // Give the new coach a stable page address straight away.
      await supabase.from("course_coaches").update({ slug: coachSlug(name, data.id) }).eq("id", data.id);
      setName(""); setCountry(""); setDegree(""); setSelectedFile(null);
      const fi = document.getElementById("coach-photo") as HTMLInputElement | null; if (fi) fi.value = "";
      fetchData();
    } else {
      alert(`خطأ: ${error?.message}`);
    }
  }

  async function deleteItem(id: number) {
    if (confirm("حذف هذا المدرب؟")) {
      await supabase.from("course_coaches").delete().eq("id", id);
      fetchData();
    }
  }

  function openEdit(item: any) {
    setEditing(item);
    setEditName(item.name || "");
    setEditCountry(item.country || "");
    setEditDegree(item.degree || "");
    setEditTitle(item.title || "");
    setEditBio(item.bio || "");
    setEditBioAr(item.bio_ar || "");
    setEditCerts(Array.isArray(item.certificates) ? item.certificates.map((c: any) => ({ ...emptyCert, ...c, file: null })) : []);
    setEditDetails(Array.isArray(item.details) ? item.details.map((d: any) => ({ label: d.label || "", value: d.value || "" })) : []);
    setEditImage(null);
  }

  async function saveEdit() {
    if (!editing) return;
    let imageUrl = editing.image;
    if (editImage) {
      const url = await handleUpload(editImage);
      if (!url) return;
      imageUrl = url;
    }

    const certificates: any[] = [];
    for (const c of editCerts) {
      let img = c.image;
      if (c.file) {
        const url = await handleUpload(c.file, "cert");
        if (!url) return;
        img = url;
      }
      if (!c.title.trim() && !img) continue;
      certificates.push({ title: c.title.trim(), issuer: c.issuer.trim(), year: c.year.trim(), note: c.note.trim(), image: img });
    }

    const details = editDetails
      .filter((d) => d.label.trim() || d.value.trim())
      .map((d) => ({ label: d.label.trim(), value: d.value.trim() }));

    const { error } = await supabase.from("course_coaches").update({
      name: editName,
      country: editCountry,
      degree: editDegree,
      title: editTitle,
      bio: editBio,
      bio_ar: editBioAr,
      certificates,
      details,
      image: imageUrl,
      slug: editing.slug || coachSlug(editName, editing.id),
    }).eq("id", editing.id);

    if (error) { alert(`خطأ: ${error.message}`); return; }
    setEditing(null);
    fetchData();
  }

  function updateCert(i: number, patch: Partial<CertRow>) {
    setEditCerts(editCerts.map((c, idx) => (idx === i ? { ...c, ...patch } : c)));
  }
  function addCert() { setEditCerts([...editCerts, { ...emptyCert }]); }
  function removeCert(i: number) { setEditCerts(editCerts.filter((_, idx) => idx !== i)); }

  function updateDetail(i: number, patch: Partial<DetailRow>) {
    setEditDetails(editDetails.map((d, idx) => (idx === i ? { ...d, ...patch } : d)));
  }
  function addDetail() { setEditDetails([...editDetails, { label: "", value: "" }]); }
  function removeDetail(i: number) { setEditDetails(editDetails.filter((_, idx) => idx !== i)); }

  const inputClass = "w-full bg-black border border-zinc-700 p-3 rounded-xl outline-none focus:border-green-500 text-white";
  const smallInput = "w-full bg-black border border-zinc-700 px-3 py-2 rounded-lg outline-none focus:border-green-500 text-white text-sm";
  const fileClass = "text-sm file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-green-600 file:text-white hover:file:bg-green-700 cursor-pointer w-full";
  const sectionClass = "bg-black/40 border border-zinc-800 rounded-2xl p-4 space-y-3";

  return (
    <div>
      <h1 className="text-3xl font-bold text-green-500 mb-8">🥋 المدربين والحكام</h1>

      <div className="bg-zinc-900/50 border border-zinc-800 p-4 rounded-xl mb-6 text-sm text-gray-400">
        هذه القائمة تظهر في صفحة Coaches &amp; Referees. كل مدرب له صفحة خاصة به تفتح بالضغط على صورته،
        وفيها الشهادات والتفاصيل اللي بتضيفها من زرار «تعديل».
      </div>

      <form onSubmit={addItem} className="bg-zinc-900 p-6 rounded-2xl mb-8 space-y-4 border border-zinc-800">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <input type="text" placeholder="الاسم" value={name} onChange={(e) => setName(e.target.value)} required className={inputClass} />
          <input type="text" placeholder="الدولة" value={country} onChange={(e) => setCountry(e.target.value)} className={inputClass} />
          <input type="text" placeholder="الدرجة" value={degree} onChange={(e) => setDegree(e.target.value)} className={inputClass} />
        </div>
        <div>
          <label className="block text-sm text-gray-400 mb-1">الصورة</label>
          <input id="coach-photo" type="file" accept="image/*" onChange={(e) => setSelectedFile(e.target.files?.[0] || null)} className={fileClass} />
        </div>
        <button type="submit" disabled={uploading} className="w-full bg-green-600 py-3 rounded-xl font-bold hover:bg-green-700 disabled:opacity-50 transition">
          {uploading ? "جاري الرفع..." : "إضافة"}
        </button>
      </form>

      <h2 className="text-xl font-bold mb-4">القائمة الحالية</h2>
      <div className="space-y-3">
        {items.length === 0 && <p className="text-gray-500 text-center py-8">لا يوجد أحد بعد</p>}
        {items.map((item) => (
          <div key={item.id} className="flex flex-wrap justify-between items-center gap-3 bg-zinc-900 p-4 rounded-xl border border-zinc-800">
            <div className="flex items-center gap-4">
              {item.image && <img src={item.image} className="w-16 h-16 object-cover rounded-lg" />}
              <div>
                <p className="font-medium text-white">{item.name}</p>
                <p className="text-sm text-gray-500">{item.country}</p>
                {item.degree && <p className="text-xs text-green-400">{item.degree}</p>}
                <p className="text-xs text-zinc-600 mt-1">
                  {Array.isArray(item.certificates) && item.certificates.length > 0
                    ? `${item.certificates.length} شهادة`
                    : "لا شهادات بعد"}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Link
                href={`/players/coaches/${item.slug || item.id}`}
                target="_blank"
                className="bg-zinc-800 text-gray-300 hover:bg-zinc-700 px-4 py-2 rounded-lg text-sm transition"
              >
                الصفحة ↗
              </Link>
              <button onClick={() => openEdit(item)} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 transition">✏️ تعديل</button>
              <button onClick={() => deleteItem(item.id)} className="bg-zinc-800 text-red-400 hover:bg-red-600 hover:text-white px-4 py-2 rounded-lg transition">حذف</button>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4 py-6">
          <div className="bg-zinc-900 rounded-3xl border border-zinc-700 p-6 sm:p-8 w-full max-w-3xl space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-white">تعديل: {editing.name}</h2>
              <Link
                href={`/players/coaches/${editing.slug || editing.id}`}
                target="_blank"
                className="text-sm text-green-400 hover:text-green-300"
              >
                فتح الصفحة ↗
              </Link>
            </div>

            <div className={sectionClass}>
              <p className="text-sm font-bold text-gray-300">البيانات الأساسية</p>
              <input type="text" value={editName} onChange={(e) => setEditName(e.target.value)} className={inputClass} placeholder="الاسم" />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input type="text" value={editCountry} onChange={(e) => setEditCountry(e.target.value)} className={inputClass} placeholder="الدولة" />
                <input type="text" value={editDegree} onChange={(e) => setEditDegree(e.target.value)} className={inputClass} placeholder="الدرجة (coach C / judge B)" />
                <input type="text" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} className={inputClass} placeholder="المسمى (Head Coach)" />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-2">صورة جديدة (اختياري)</label>
                <input type="file" accept="image/*" onChange={(e) => setEditImage(e.target.files?.[0] || null)} className={fileClass} />
              </div>
            </div>

            <div className={sectionClass}>
              <p className="text-sm font-bold text-gray-300">نبذة</p>
              <textarea value={editBio} onChange={(e) => setEditBio(e.target.value)} rows={4} className={inputClass} placeholder="نبذة بالإنجليزي (تظهر في صفحته وفي جوجل)" />
              <textarea value={editBioAr} onChange={(e) => setEditBioAr(e.target.value)} rows={4} className={inputClass} placeholder="نبذة بالعربي (اختياري)" dir="rtl" />
            </div>

            <div className={sectionClass}>
              <div className="flex items-center justify-between">
                <p className="text-sm font-bold text-gray-300">الشهادات</p>
                <button type="button" onClick={addCert} className="text-sm bg-zinc-800 hover:bg-zinc-700 px-3 py-2 rounded-lg text-white">+ إضافة شهادة</button>
              </div>
              {editCerts.length === 0 && <p className="text-xs text-zinc-500">لا شهادات بعد.</p>}
              {editCerts.map((c, i) => (
                <div key={i} className="border border-zinc-800 rounded-xl p-3 space-y-2 bg-black/40">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-zinc-500">شهادة {i + 1}</span>
                    <button type="button" onClick={() => removeCert(i)} className="text-xs text-red-400 hover:text-red-300">حذف</button>
                  </div>
                  <input type="text" value={c.title} onChange={(e) => updateCert(i, { title: e.target.value })} className={smallInput} placeholder="اسم الشهادة" />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input type="text" value={c.issuer} onChange={(e) => updateCert(i, { issuer: e.target.value })} className={smallInput} placeholder="الجهة المانحة" />
                    <input type="text" value={c.year} onChange={(e) => updateCert(i, { year: e.target.value })} className={smallInput} placeholder="السنة" />
                  </div>
                  <input type="text" value={c.note} onChange={(e) => updateCert(i, { note: e.target.value })} className={smallInput} placeholder="ملاحظات (اختياري)" />
                  <div className="flex items-center gap-3">
                    {c.image && <img src={c.image} className="w-12 h-12 object-cover rounded" />}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => updateCert(i, { file: e.target.files?.[0] || null })}
                      className="text-xs file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-zinc-700 file:text-white cursor-pointer w-full"
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className={sectionClass}>
              <div className="flex items-center justify-between">
                <p className="text-sm font-bold text-gray-300">تفاصيل إضافية</p>
                <button type="button" onClick={addDetail} className="text-sm bg-zinc-800 hover:bg-zinc-700 px-3 py-2 rounded-lg text-white">+ إضافة سطر</button>
              </div>
              {editDetails.length === 0 && <p className="text-xs text-zinc-500">زي: رقم الرخصة، النادي، سنوات الخبرة، التخصص.</p>}
              {editDetails.map((d, i) => (
                <div key={i} className="flex gap-2 items-center">
                  <input type="text" value={d.label} onChange={(e) => updateDetail(i, { label: e.target.value })} className={smallInput} placeholder="العنوان" />
                  <input type="text" value={d.value} onChange={(e) => updateDetail(i, { value: e.target.value })} className={smallInput} placeholder="القيمة" />
                  <button type="button" onClick={() => removeDetail(i)} className="text-xs text-red-400 hover:text-red-300 shrink-0">حذف</button>
                </div>
              ))}
            </div>

            <div className="flex gap-3">
              <button onClick={saveEdit} disabled={uploading} className="flex-1 bg-green-600 py-3 rounded-xl font-bold hover:bg-green-700 transition disabled:opacity-50">
                {uploading ? "جاري الرفع..." : "حفظ التعديلات"}
              </button>
              <button onClick={() => setEditing(null)} className="flex-1 bg-zinc-800 py-3 rounded-xl font-bold hover:bg-zinc-700 transition">إلغاء</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
