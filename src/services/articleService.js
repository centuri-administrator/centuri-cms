import { supabase } from "../supabase.js";

// Mengambil seluruh berita untuk admin
export async function getAllArticles() {
  const { data, error } = await supabase
    .from("articles")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Gagal mengambil berita:", error);
    throw error;
  }

  return data;
}

// Mengambil berita yang sudah diterbitkan untuk publik
export async function getPublishedArticles() {
  const { data, error } = await supabase
    .from("articles")
    .select("*")
    .eq("status", "Terbit")
    .order("date", { ascending: false });

  if (error) {
    console.error("Gagal mengambil berita publik:", error);
    throw error;
  }

  return data;
}

// Menambahkan berita baru
export async function addArticle(article) {
  const { data, error } = await supabase
    .from("articles")
    .insert([article])
    .select()
    .single();

  if (error) {
    console.error("Gagal menambahkan berita:", error);
    throw error;
  }

  return data;
}

// Memperbarui berita
export async function updateArticle(id, article) {
  const { data, error } = await supabase
    .from("articles")
    .update({
      ...article,
      updated_at: new Date().toISOString()
    })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    console.error("Gagal memperbarui berita:", error);
    throw error;
  }

  return data;
}


// Menghapus berita beserta foto sampul dari Supabase Storage
export async function deleteArticle(id) {
  // Ambil data berita terlebih dahulu
  const { data: article, error: fetchError } = await supabase
    .from("articles")
    .select("image")
    .eq("id", id)
    .single();

  if (fetchError) {
    console.error("Gagal mengambil data berita:", fetchError);
    throw fetchError;
  }

  // Hapus foto jika tersedia
  if (article.image) {
    const imageUrl = article.image;

    const marker = "/storage/v1/object/public/centuri-images/";
    const imageIndex = imageUrl.indexOf(marker);

    if (imageIndex !== -1) {
      const imagePath = decodeURIComponent(
        imageUrl.substring(imageIndex + marker.length)
      );

      if (imagePath.startsWith("articles/")) {
        const { error: imageError } = await supabase.storage
          .from("centuri-images")
          .remove([imagePath]);

        if (imageError) {
          console.error("Gagal menghapus foto berita:", imageError);
          throw imageError;
        }
      }
    }
  }

  // Hapus data berita setelah foto berhasil dihapus
  const { error: deleteError } = await supabase
    .from("articles")
    .delete()
    .eq("id", id);

  if (deleteError) {
    console.error("Gagal menghapus berita:", deleteError);
    throw deleteError;
  }

  return true;
}

// Mengunggah foto sampul berita ke Supabase Storage
export async function uploadArticleImage(file, fileName) {
  const { data, error } = await supabase.storage
    .from("centuri-images")
    .upload(`articles/${fileName}`, file, {
      contentType: file.type,
      upsert: true
    });

  if (error) {
    console.error("Gagal mengunggah foto berita:", error);
    throw error;
  }

  const { data: publicData } = supabase.storage
    .from("centuri-images")
    .getPublicUrl(data.path);

  return publicData.publicUrl;
}