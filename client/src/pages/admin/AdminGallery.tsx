import AdminLayout from "@/components/admin/AdminLayout";
import { trpc } from "@/lib/trpc";
import { useRef, useState } from "react";
import { toast } from "sonner";

export default function AdminGallery() {
  const { data: images, isLoading } = trpc.gallery.listAllImages.useQuery();
  const utils = trpc.useUtils();
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [editCaption, setEditCaption] = useState<{ id: number; caption: string } | null>(null);

  const uploadFile = trpc.upload.uploadFile.useMutation({
    onError: (err) => { toast.error(err.message); setUploading(false); },
  });

  const addImage = trpc.gallery.addImage.useMutation({
    onSuccess: () => { toast.success("Image added"); utils.gallery.listAllImages.invalidate(); setUploading(false); },
    onError: (err) => { toast.error(err.message); setUploading(false); },
  });

  const updateCaption = trpc.gallery.updateCaption.useMutation({
    onSuccess: () => { toast.success("Caption updated"); utils.gallery.listAllImages.invalidate(); setEditCaption(null); },
    onError: (err) => toast.error(err.message),
  });

  const deleteImage = trpc.gallery.deleteImage.useMutation({
    onSuccess: () => { toast.success("Image removed"); utils.gallery.listAllImages.invalidate(); },
    onError: (err) => toast.error(err.message),
  });

  const toggleVisibility = trpc.gallery.toggleVisibility.useMutation({
    onSuccess: () => utils.gallery.listAllImages.invalidate(),
    onError: (err) => toast.error(err.message),
  });

  const handleFiles = async (files: FileList) => {
    setUploading(true);
    for (const file of Array.from(files)) {
      if (!file.type.startsWith("image/")) { toast.error(`${file.name} is not an image`); continue; }
      await new Promise<void>((resolve) => {
        const reader = new FileReader();
        reader.onload = async () => {
          const base64 = (reader.result as string).split(",")[1];
          const uploaded = await uploadFile.mutateAsync({ fileName: file.name, fileType: file.type, fileData: base64, folder: "gallery" });
          await addImage.mutateAsync({ url: uploaded.url, fileKey: uploaded.key, caption: "" });
          resolve();
        };
        reader.readAsDataURL(file);
      });
    }
    setUploading(false);
  };

  return (
    <AdminLayout title="Gallery">
      <div className="space-y-6">
        {/* Upload zone */}
        <div
          className="border-2 border-dashed border-gold-500/30 p-12 text-center hover:border-gold-500/60 transition-colors cursor-pointer"
          onClick={() => fileRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); if (e.dataTransfer.files.length) handleFiles(e.dataTransfer.files); }}
        >
          <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => { if (e.target.files?.length) handleFiles(e.target.files); }} />
          {uploading ? (
            <div className="flex flex-col items-center gap-3">
              <div className="w-8 h-8 border-2 border-gold-500 border-t-transparent rounded-full animate-spin" />
              <p className="font-display text-xs tracking-widests uppercase text-gold-500">Uploading...</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3">
              <svg className="w-10 h-10 text-gold-500/40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <p className="font-display text-xs tracking-widests uppercase text-onyx-400">Click or drag images to upload</p>
              <p className="font-serif text-xs text-onyx-600 italic">PNG, JPG, WebP · Multiple files supported</p>
            </div>
          )}
        </div>

        {/* Images grid */}
        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1,2,3,4,5,6].map((i) => <div key={i} className="aspect-square bg-onyx-800/50 animate-shimmer" />)}
          </div>
        ) : images && images.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {images.map((img) => (
              <div key={img.id} className={`relative group border ${img.isVisible ? "border-gold-500/20" : "border-onyx-700/50 opacity-60"}`}>
                <div className="aspect-square overflow-hidden bg-onyx-800">
                  <img src={img.url} alt={img.caption ?? ""} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                </div>
                {/* Overlay actions */}
                <div className="absolute inset-0 bg-onyx-950/80 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 p-2">
                  <button onClick={() => setEditCaption({ id: img.id, caption: img.caption ?? "" })}
                    className="w-full py-1.5 border border-gold-500/50 text-gold-400 font-display text-xs tracking-widests uppercase hover:bg-gold-500/10 transition-colors">
                    Caption
                  </button>
                  <button onClick={() => toggleVisibility.mutate({ id: img.id, isVisible: !img.isVisible })}
                    className={`w-full py-1.5 border font-display text-xs tracking-widests uppercase transition-colors ${
                      img.isVisible ? "border-onyx-600 text-onyx-400 hover:border-onyx-500" : "border-green-500/50 text-green-400 hover:bg-green-500/10"
                    }`}>
                    {img.isVisible ? "Hide" : "Show"}
                  </button>
                  <button onClick={() => { if (confirm("Remove image?")) deleteImage.mutate({ id: img.id }); }}
                    className="w-full py-1.5 border border-red-500/40 text-red-400 font-display text-xs tracking-widests uppercase hover:bg-red-500/10 transition-colors">
                    Delete
                  </button>
                </div>
                {/* Caption badge */}
                {img.caption && (
                  <div className="absolute bottom-0 left-0 right-0 bg-onyx-950/80 px-2 py-1">
                    <p className="font-serif text-xs text-onyx-300 truncate italic">{img.caption}</p>
                  </div>
                )}
                {!img.isVisible && (
                  <div className="absolute top-2 right-2 bg-onyx-800 border border-onyx-600 px-2 py-0.5">
                    <span className="font-display text-xs tracking-widests uppercase text-onyx-500">Hidden</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 border border-gold-500/20">
            <p className="font-serif text-onyx-400 italic">No gallery images yet. Upload some above.</p>
          </div>
        )}
      </div>

      {/* Caption edit modal */}
      {editCaption && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="relative w-full max-w-sm bg-onyx-900 border border-gold-500/30 p-6">
            <div className="absolute top-0 left-0 w-5 h-5 border-t-2 border-l-2 border-gold-500/60" />
            <div className="absolute bottom-0 right-0 w-5 h-5 border-b-2 border-r-2 border-gold-500/60" />
            <h3 className="font-display text-sm text-gold-400 tracking-widests uppercase mb-4">Edit Caption</h3>
            <input type="text" value={editCaption.caption} onChange={(e) => setEditCaption({ ...editCaption, caption: e.target.value })}
              className="w-full bg-onyx-800 border border-gold-500/20 text-foreground px-4 py-3 font-serif text-sm focus:outline-none focus:border-gold-500/60 transition-colors mb-4"
              placeholder="Image caption..." />
            <div className="flex gap-3">
              <button onClick={() => updateCaption.mutate({ id: editCaption.id, caption: editCaption.caption })}
                disabled={updateCaption.isPending}
                className="btn-press flex-1 py-3 bg-gold-500 text-onyx-950 font-display text-xs tracking-widests uppercase hover:bg-gold-400 transition-colors disabled:opacity-50">
                Save
              </button>
              <button onClick={() => setEditCaption(null)}
                className="btn-press flex-1 py-3 border border-gold-500/30 text-gold-400 font-display text-xs tracking-widests uppercase hover:border-gold-500/60 transition-colors">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
