
import React, { useState, useCallback } from 'react';
import Header from './components/Header';
import ImageUploader from './components/ImageUploader';
import ResultDisplay from './components/ResultDisplay';
import Loader from './components/Loader';
import ErrorMessage from './components/ErrorMessage';
import { transformImage } from './services/geminiService';

const App: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<File | null>(null);
  const [originalImageUrl, setOriginalImageUrl] = useState<string | null>(null);
  const [stylePrompt, setStylePrompt] = useState<string>('');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleImageChange = (file: File) => {
    setOriginalImage(file);
    setGeneratedImage(null);
    setError(null);
    const reader = new FileReader();
    reader.onloadend = () => {
      setOriginalImageUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const fileToGenerativePart = async (file: File) => {
    const base64EncodedDataPromise = new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
      reader.readAsDataURL(file);
    });
    return {
      inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
    };
  };

  const handleTransform = useCallback(async () => {
    if (!originalImage || !stylePrompt.trim()) {
      setError('Please upload an image and provide a style prompt.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);

    try {
      const { inlineData } = await fileToGenerativePart(originalImage);
      const fullPrompt = `Transform the clothing item in this image to match the following style: "${stylePrompt}". Maintain the original composition and shape of the clothing as much as possible, focusing only on changing its style, color, and texture as described.`;

      const newImageBase64 = await transformImage(inlineData.data, inlineData.mimeType, fullPrompt);
      if (newImageBase64) {
        setGeneratedImage(`data:image/png;base64,${newImageBase64}`);
      } else {
        throw new Error('The AI could not generate an image. Please try a different prompt or image.');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
      setError(`Generation failed: ${errorMessage}`);
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [originalImage, stylePrompt]);
  
  const resetState = () => {
    setOriginalImage(null);
    setOriginalImageUrl(null);
    setStylePrompt('');
    setGeneratedImage(null);
    setError(null);
    setIsLoading(false);
  }

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col items-center p-4 sm:p-6 lg:p-8 font-sans">
      <div className="w-full max-w-4xl mx-auto">
        <Header />

        <main className="mt-8 bg-gray-800/50 p-6 rounded-2xl shadow-2xl border border-gray-700 backdrop-blur-sm">
          {!originalImageUrl && (
            <ImageUploader onImageChange={handleImageChange} />
          )}

          {originalImageUrl && !generatedImage && !isLoading && !error && (
             <div className="flex flex-col items-center">
                <img src={originalImageUrl} alt="Uploaded clothing" className="max-h-80 rounded-lg shadow-lg mb-6"/>
             </div>
          )}

          {originalImageUrl && (
            <div className="space-y-6">
              <div className="w-full">
                <label htmlFor="style-prompt" className="block text-sm font-medium text-indigo-300 mb-2">
                  Enter Your Desired Style
                </label>
                <input
                  id="style-prompt"
                  type="text"
                  value={stylePrompt}
                  onChange={(e) => setStylePrompt(e.target.value)}
                  placeholder="e.g., Vintage 90s hip-hop, Cyberpunk aesthetic"
                  className="w-full bg-gray-900 border border-gray-600 rounded-md py-3 px-4 text-white placeholder-gray-500 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                  disabled={isLoading}
                />
              </div>
              <div className="flex flex-col sm:flex-row gap-4">
                 <button
                    onClick={handleTransform}
                    disabled={isLoading || !stylePrompt}
                    className="w-full flex-1 bg-indigo-600 text-white font-bold py-3 px-6 rounded-md hover:bg-indigo-500 disabled:bg-gray-600 disabled:cursor-not-allowed transition-all duration-300 ease-in-out flex items-center justify-center gap-2"
                  >
                   <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                     <path d="M11.957 2.03a.5.5 0 01.043.699l-1 1.5a.5.5 0 01-.84.058L8.79 2.72a.5.5 0 01.699-.707l.957 1.435 1.5-1a.5.5 0 01.707.02l.957 1.435 1.5-1a.5.5 0 01.707.707l-1.5 1 .958 1.435a.5.5 0 01-.02.707l-1.5 1-.957 1.435a.5.5 0 01-.707.02l-1.5-1-.957-1.435a.5.5 0 01.02-.707l1.5-1 .957-1.435-1.457-2.185a.5.5 0 01.659-.815zM8.5 3.5a.5.5 0 01.5.5v2a.5.5 0 01-1 0v-2a.5.5 0 01.5-.5zM6 6.5a.5.5 0 01.5.5v2a.5.5 0 01-1 0v-2a.5.5 0 01.5-.5zM12 6.5a.5.5 0 01.5.5v2a.5.5 0 01-1 0v-2a.5.5 0 01.5-.5zM4.5 9.5a.5.5 0 01.5.5v2a.5.5 0 01-1 0v-2a.5.5 0 01.5-.5zM14.5 9.5a.5.5 0 01.5.5v2a.5.5 0 01-1 0v-2a.5.5 0 01.5-.5z"/>
                     <path d="M5 15.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5zM15 15.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z"/>
                     <path d="M10 18.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z"/>
                   </svg>
                   {isLoading ? 'Transforming...' : 'Transform!'}
                 </button>
                 <button 
                  onClick={resetState}
                  className="w-full sm:w-auto bg-gray-700 text-white font-bold py-3 px-6 rounded-md hover:bg-gray-600 transition-colors"
                 >
                   Start Over
                 </button>
              </div>
            </div>
          )}

          {isLoading && <Loader />}
          {error && <ErrorMessage message={error} />}
          
          {generatedImage && originalImageUrl && !isLoading && (
            <ResultDisplay
              originalImage={originalImageUrl}
              generatedImage={generatedImage}
            />
          )}

        </main>
      </div>
    </div>
  );
};

export default App;
