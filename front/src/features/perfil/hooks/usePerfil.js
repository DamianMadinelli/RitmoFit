import { useState, useEffect, useCallback, useContext } from 'react';
import * as perfilApi from '../services/perfilApi';
import { AuthContext } from '../../../shared/contexts/AuthProvider';

export function usePerfil() {
  const { user, reload: reloadAuthUser } = useContext(AuthContext);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await perfilApi.fetchProfile();
      setProfile(data);
      return data;
    } catch (err) {
      setError(err);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    load().then(() => {
      if (!mounted) return;
    });
    return () => (mounted = false);
  }, [load]);

  const update = async (profileData, localUri, mimeType) => {
    setLoading(true);
    try {
      const updatedProfile = await perfilApi.updateProfile(profileData, localUri, mimeType);
      setProfile(updatedProfile);
      if (reloadAuthUser) reloadAuthUser(updatedProfile);
      return updatedProfile;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const uploadPhoto = async (localUri) => {
    setLoading(true);
    try {
      const updatedProfile = await perfilApi.updateProfilePhoto(localUri);
      setProfile(updatedProfile);
      if (reloadAuthUser) reloadAuthUser(updatedProfile);
      return updatedProfile;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  };


  return {
    profile: profile || user,
    loading,
    error,
    reload: load,
    update,
    uploadPhoto
  };
}

export default usePerfil;