const Map = ({ children }) => <div data-testid="map">{children}</div>;

const Marker = ({ longitude, latitude, children, onClick }) => (
  <div
    data-testid="marker"
    data-longitude={longitude}
    data-latitude={latitude}
    onClick={onClick}
  >
    {children}
  </div>
);

const Popup = ({ longitude, latitude, children, onClose }) => (
  <div
    data-testid="popup"
    data-longitude={longitude}
    data-latitude={latitude}
    onClick={onClose}
  >
    {children}
  </div>
);

export { Map, Marker, Popup };
export default Map;
