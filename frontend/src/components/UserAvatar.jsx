import React, { useMemo } from 'react';

const UserAvatar = ({ user, size = 12, className = '' }) => {
  const stringToColor = (string) => {
    let hash = 0;
    for (let i = 0; i < string.length; i++) {
      hash = string.charCodeAt(i) + ((hash << 5) - hash);
    }
    const hue = Math.abs(hash % 360);
    return `hsl(${hue}, 70%, 60%)`;
  };

  const bgColor = useMemo(() => stringToColor(user?._id || user?.name || 'user'), [user?._id, user?.name]);
  const initials = user?.name ? user.name.charAt(0).toUpperCase() : 'U';
  
  if (user?.avatar) {
    return (
      <img
        src={user.avatar}
        alt={user.name || 'User'}
        className={`w-${size} h-${size} rounded-full object-cover ${className}`}
      />
    );
  }

  return (
    <div 
      className={`w-${size} h-${size} rounded-full flex items-center justify-center text-white font-semibold ${className}`}
      style={{ 
        backgroundColor: bgColor, 
        fontSize: `${size * 0.6}px`,
        fontWeight: 'bold'
      }}
    >
      {initials}
    </div>
  );
};

export default UserAvatar;
