
import React, { useState } from 'react';

interface RatingProps {
  currentRating: number;
  onRate: (rating: number) => void;
  maxRating?: number;
}

const Rating: React.FC<RatingProps> = ({ currentRating, onRate, maxRating = 5 }) => {
  const [hoverRating, setHoverRating] = useState(0);

  return (
    <div className="flex items-center space-x-1">
      {Array.from({ length: maxRating }, (_, i) => {
        const ratingValue = i + 1;
        return (
          <button
            type="button"
            key={ratingValue}
            className={`text-2xl transition-colors duration-200 ${
              ratingValue <= (hoverRating || currentRating) ? 'text-cyan-400' : 'text-slate-700 hover:text-slate-600'
            }`}
            onClick={() => onRate(ratingValue)}
            onMouseEnter={() => setHoverRating(ratingValue)}
            onMouseLeave={() => setHoverRating(0)}
            aria-label={`Rate ${ratingValue} out of ${maxRating}`}
          >
            ★
          </button>
        );
      })}
    </div>
  );
};

export default Rating;
