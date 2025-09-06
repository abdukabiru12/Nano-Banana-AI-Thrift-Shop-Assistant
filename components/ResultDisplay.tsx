
import React from 'react';

interface ResultDisplayProps {
  originalImage: string;
  generatedImage: string;
}

const ResultDisplay: React.FC<ResultDisplayProps> = ({ originalImage, generatedImage }) => {
  return (
    <div className="mt-8 animate-fade-in">
      <h2 className="text-2xl font-bold text-center mb-6 text-indigo-300">Transformation Complete!</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="flex flex-col items-center">
          <h3 className="text-lg font-semibold mb-2 text-gray-400">Original</h3>
          <img src={originalImage} alt="Original clothing" className="rounded-lg shadow-lg w-full h-auto object-cover max-h-96" />
        </div>
        <div className="flex flex-col items-center">
          <h3 className="text-lg font-semibold mb-2 text-gray-400">Styled</h3>
          <img src={generatedImage} alt="AI generated clothing" className="rounded-lg shadow-lg w-full h-auto object-cover max-h-96" />
        </div>
      </div>
    </div>
  );
};

export default ResultDisplay;
