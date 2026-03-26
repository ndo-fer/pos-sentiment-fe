import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

export const PRODUCT_IMAGE_BUCKET = "product-images";
export const MAX_PRODUCT_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

function slugifyProductName(productName: string) {
  const slug = productName
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return slug || "product";
}

function getFileExtension(file: File) {
  const extension = file.name.split(".").pop()?.toLowerCase();
  return extension && /^[a-z0-9]+$/.test(extension) ? extension : "bin";
}

export function validateProductImageFile(file: File) {
  if (!file.type.startsWith("image/")) {
    return "File gambar harus berformat image.";
  }

  if (file.size > MAX_PRODUCT_IMAGE_SIZE_BYTES) {
    return "Ukuran gambar maksimal 5 MB.";
  }

  return null;
}

export async function uploadProductImage(
  supabase: SupabaseClient<Database>,
  file: File,
  productName: string
) {
  const objectPath = `${slugifyProductName(productName)}/${Date.now()}-${crypto.randomUUID()}.${getFileExtension(file)}`;
  const { error } = await supabase.storage
    .from(PRODUCT_IMAGE_BUCKET)
    .upload(objectPath, file, {
      cacheControl: "3600",
      contentType: file.type || undefined,
      upsert: false,
    });

  if (error) {
    throw error;
  }

  const { data } = supabase.storage
    .from(PRODUCT_IMAGE_BUCKET)
    .getPublicUrl(objectPath);

  return {
    objectPath,
    publicUrl: data.publicUrl,
  };
}

export function getProductImageObjectPath(imageUrl?: string | null) {
  if (!imageUrl) {
    return null;
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!supabaseUrl) {
    return null;
  }

  try {
    const projectUrl = new URL(supabaseUrl);
    const publicImageUrl = new URL(imageUrl);
    const publicPathPrefix = `/storage/v1/object/public/${PRODUCT_IMAGE_BUCKET}/`;

    if (projectUrl.origin !== publicImageUrl.origin) {
      return null;
    }

    if (!publicImageUrl.pathname.startsWith(publicPathPrefix)) {
      return null;
    }

    return decodeURIComponent(
      publicImageUrl.pathname.slice(publicPathPrefix.length)
    );
  } catch {
    return null;
  }
}

export async function deleteProductImage(
  supabase: SupabaseClient<Database>,
  imageUrl?: string | null
) {
  const objectPath = getProductImageObjectPath(imageUrl);

  if (!objectPath) {
    return false;
  }

  const { error } = await supabase.storage
    .from(PRODUCT_IMAGE_BUCKET)
    .remove([objectPath]);

  if (error) {
    throw error;
  }

  return true;
}
