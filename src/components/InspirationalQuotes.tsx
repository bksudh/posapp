import { useState, useEffect } from 'react';

const quotes = [
  "Silence is the language of the soul.",
  "Peace is the greatest power.",
  "Meditation connects you to your inner light.",
  "Be still — and know yourself.",
  "The world changes when you change your vibration.",
];

export const InspirationalQuotes = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [fade, setFade] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setFade(false);
      setTimeout(() => {
        setCurrentIndex((prev) => (prev + 1) % quotes.length);
        setFade(true);
      }, 500);
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="text-center py-6">
      <p
        className={`text-lg md:text-xl text-purple-200 italic transition-opacity duration-500 ${
          fade ? 'opacity-100' : 'opacity-0'
        }`}
      >
        "{quotes[currentIndex]}"
      </p>
    </div>
  );
};
