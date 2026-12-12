import { CONFIG } from './config.js';

export function hasCloudinary() {
  return Boolean(CONFIG.cloudinary?.cloudName && CONFIG.cloudinary?.uploadPreset);
}

export async function uploadToCloudinary(file, { onProgress } = {}) {
  if (!hasCloudinary()) {
    throw new Error('Cloudinary is not configured. Add cloudName and uploadPreset in src/config.js.');
  }

  const { cloudName, uploadPreset, folder } = CONFIG.cloudinary;
  const endpoint = `https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`;

  const form = new FormData();
  form.append('file', file);
  form.append('upload_preset', uploadPreset);
  if (folder) form.append('folder', folder);

  // Use XHR for progress
  const result = await new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', endpoint);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && typeof onProgress === 'function') {
        onProgress(Math.round((e.loaded / e.total) * 100));
      }
    };
    xhr.onload = () => {
      try {
        const json = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300) resolve(json);
        else reject(new Error(json?.error?.message || 'Upload failed'));
      } catch (err) {
        reject(err);
      }
    };
    xhr.onerror = () => reject(new Error('Network error during upload'));
    xhr.send(form);
  });

  return {
    url: result.secure_url,
    publicId: result.public_id,
    resourceType: result.resource_type, // image | video
    format: result.format,
    width: result.width,
    height: result.height,
    duration: result.duration,
  };
}
