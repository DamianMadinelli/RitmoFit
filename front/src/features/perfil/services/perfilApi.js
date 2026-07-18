import api from "../../../shared/services/api";

export async function fetchProfile() {
  const { data } = await api.get("/api/profile/profile");
  return data;
}
export async function updateProfile(profileData = {}, localUri, mimeType) {
  // If no file is provided, send JSON. Include legacy keys when appropriate.
  if (!localUri) {
    const body = { ...profileData };
    if (profileData.alturaCm !== undefined) body.altura = profileData.alturaCm;
    if (profileData.pesoKg !== undefined) body.peso = profileData.pesoKg;
    const { data } = await api.put('/api/profile/profile', body);
    return data;
  }

  // If a file URI is provided, build FormData and send multipart/form-data
  const formData = new FormData();

  if (profileData.name !== undefined) formData.append('name', String(profileData.name));
  if (profileData.email !== undefined) formData.append('email', String(profileData.email));
  if (profileData.edad !== undefined) formData.append('edad', String(profileData.edad));
  if (profileData.alturaCm !== undefined) {
    formData.append('alturaCm', String(profileData.alturaCm));
    formData.append('altura', String(profileData.alturaCm));
  }
  if (profileData.pesoKg !== undefined) {
    formData.append('pesoKg', String(profileData.pesoKg));
    formData.append('peso', String(profileData.pesoKg));
  }

  // Derive filename and mime type
  let filename = 'photo.jpg';
  try {
    const parts = String(localUri).split('/');
    filename = parts[parts.length - 1] || filename;
    if (filename.includes('?')) filename = filename.split('?')[0];
  } catch (e) {
    filename = 'photo.jpg';
  }

  const ext = filename && filename.includes('.') ? filename.split('.').pop().toLowerCase() : '';
  let type = mimeType || 'image/jpeg';
  if (!mimeType) {
    if (ext === 'png') type = 'image/png';
    else if (ext === 'jpg' || ext === 'jpeg') type = 'image/jpeg';
    else type = 'image/jpeg';
  }

  formData.append('photo', {
    uri: localUri,
    name: filename || 'photo.jpg',
    type,
  });

  const { data } = await api.put('/api/profile/profile', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

  return data;
}

// Backwards-compatible helper: upload only photo via the main update endpoint
export async function updateProfilePhoto(localUri, mimeType) {
  return updateProfile({}, localUri, mimeType);
}