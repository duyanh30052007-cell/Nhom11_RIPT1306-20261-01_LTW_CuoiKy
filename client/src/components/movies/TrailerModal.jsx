import Modal from '../common/Modal';

const TrailerModal = ({ movie, onClose }) => {
  return (
    <Modal
      isOpen={Boolean(movie)}
      onClose={onClose}
      title={movie ? `Trailer: ${movie.title}` : 'Trailer Phim'}
      maxWidth="max-w-3xl"
    >
      {movie?.trailerUrl ? (
        <div className="aspect-video w-full rounded-xl overflow-hidden bg-black">
          <iframe
            src={movie.trailerUrl}
            title={`Trailer ${movie.title}`}
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      ) : (
        <p className="text-sm text-slate-500">Phim này hiện chưa có trailer.</p>
      )}
    </Modal>
  );
};

export default TrailerModal;
