interface StarRatingProps {
  value: number;
  onChange?: (value: number) => void;
}

// Muestra 5 estrellas; si recibe onChange se vuelve interactivo (para calificar)
export function StarRating({ value, onChange }: StarRatingProps) {
  return (
    <div className="stars" role={onChange ? 'radiogroup' : undefined}>
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          className={`star ${star <= value ? 'star-filled' : ''} ${onChange ? 'star-clickable' : ''}`}
          onClick={onChange ? () => onChange(star) : undefined}
          disabled={!onChange}
          aria-label={`${star} estrellas`}
        >
          ★
        </button>
      ))}
    </div>
  );
}
