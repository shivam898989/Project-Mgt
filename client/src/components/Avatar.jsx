import { getInitials } from '../utils/helpers';

/**
 * Avatar component — shows image or initials fallback
 * Sizes: 'sm' (32px), 'md' (40px), 'lg' (56px)
 */
export default function Avatar({ name, avatar, size = 'md' }) {
  return (
    <div className={`avatar avatar-${size}`}>
      {avatar ? (
        <img src={avatar} alt={name} />
      ) : (
        getInitials(name)
      )}
    </div>
  );
}
