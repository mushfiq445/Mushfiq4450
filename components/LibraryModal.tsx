
import React from 'react';
import { Icons } from './Icons';
import type { StoredImage } from '../types';

interface LibraryModalProps {
  isOpen: boolean;
  onClose: () => void;
  images: StoredImage[];
}

export const LibraryModal: React.FC<LibraryModalProps> = ({ isOpen, onClose, images }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex justify-center items-center" onClick={onClose}>
      <div 
        className="bg-white dark:bg-zinc-800 rounded-lg shadow-xl w-full max-w-4xl h-[80dvh] flex flex-col m-4" 
        onClick={e => e.stopPropagation()}
      >
        <div className="flex justify-between items-center border-b p-4 dark:border-zinc-700 flex-shrink-0">
          <h2 className="text-xl font-bold flex items-center"><Icons.Image className="w-6 h-6 mr-2"/> Image Library</h2>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-zinc-700">
            <Icons.X className="w-5 h-5"/>
          </button>
        </div>
        
        <div className="p-6 overflow-y-auto flex-1">
          {images.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center text-gray-500 dark:text-gray-400">
              <Icons.Image className="w-16 h-16 mb-4 text-gray-400"/>
              <h3 className="text-xl font-semibold">No Pictures Uploaded</h3>
              <p className="mt-2">Your uploaded images will appear here.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {images.map(image => (
                <div key={image.id} className="aspect-square bg-gray-100 dark:bg-zinc-700 rounded-lg overflow-hidden">
                  <img 
                    src={image.dataUrl} 
                    alt="Library image" 
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};