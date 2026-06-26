import React, { useState } from 'react';
import { Star, StarHalf } from 'lucide-react';

export const StarRating = ({ rating = 5, interactive = false, onRatingChange, size = 18 }) => {
  const [hoverRating, setHoverRating] = useState(0);

  const handleClick = (value) => {
    if (interactive && onRatingChange) {
      onRatingChange(value);
    }
  };

  const handleMouseEnter = (value) => {
    if (interactive) {
      setHoverRating(value);
    }
  };

  const handleMouseLeave = () => {
    if (interactive) {
      setHoverRating(0);
    }
  };

  const renderStars = () => {
    const stars = [];
    const activeRating = hoverRating || rating;

    for (let i = 1; i <= 5; i++) {
      const isFull = activeRating >= i;
      const isHalf = !isFull && activeRating >= i - 0.5;

      stars.push(
        <button
          key={i}
          type="button"
          disabled={!interactive}
          onClick={() => handleClick(i)}
          onMouseEnter={() => handleMouseEnter(i)}
          onMouseLeave={handleMouseLeave}
          className={`${interactive ? 'cursor-pointer transition-transform hover:scale-110' : 'cursor-default'} focus:outline-none`}
        >
          {isFull ? (
            <Star
              size={size}
              fill="#D4AF37"
              color="#D4AF37"
              className="drop-shadow-[0_1px_2px_rgba(212,175,55,0.3)]"
            />
          ) : isHalf ? (
            <div className="relative inline-block">
              <Star size={size} color="#D4AF37" className="opacity-30" />
              <div className="absolute top-0 left-0 w-1/2 overflow-hidden">
                <Star size={size} fill="#D4AF37" color="#D4AF37" />
              </div>
            </div>
          ) : (
            <Star size={size} color="#D4AF37" className="opacity-30" />
          )}
        </button>
      );
    }
    return stars;
  };

  return <div className="flex items-center gap-0.5">{renderStars()}</div>;
};

export default StarRating;
