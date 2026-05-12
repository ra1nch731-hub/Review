import { Star } from 'lucide-react';

export default function RatingPicker({ value, onChange }) {
  return (
    <div className="rating-picker" aria-label="Выбор оценки">
      {[1, 2, 3, 4, 5].map((rating) => (
        <button
          className={rating <= value ? 'star-button active' : 'star-button'}
          key={rating}
          onClick={() => onChange(rating)}
          type="button"
          aria-label={`${rating} из 5`}
        >
          <Star fill="currentColor" size={34} />
        </button>
      ))}
    </div>
  );
}
