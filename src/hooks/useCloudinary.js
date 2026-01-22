import { useState } from 'react';
import { polaroidAPI } from '../services/api';

export const useCloudinary = () => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);

  const uploadImage = async (file) => {
    try {
      setIsUploading(true);
      setUploadError(null);
      
      const response = await polaroidAPI.uploadImage(file);
      return response.data;
    } catch (error) {
      setUploadError(error.response?.data?.message || 'Upload failed');
      throw error;
    } finally {
      setIsUploading(false);
    }
  };

  const uploadFromDataURL = async (dataURL, filename = 'polaroid.png') => {
    try {
      setIsUploading(true);
      setUploadError(null);
      
      // Convert data URL to File
      const response = await fetch(dataURL);
      const blob = await response.blob();
      const file = new File([blob], filename, { type: 'image/png' });
      
      return await uploadImage(file);
    } catch (error) {
      setUploadError(error.response?.data?.message || 'Upload failed');
      throw error;
    } finally {
      setIsUploading(false);
    }
  };

  return {
    uploadImage,
    uploadFromDataURL,
    isUploading,
    uploadError
  };
};