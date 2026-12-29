export default function ServiceDetailLoading() {
  return (
    <main aria-busy="true" className="service-detail-page">
      <div className="service-detail-inner service-detail-loading">
        <p className="service-detail-loading-label">Loading service details...</p>
        <div className="service-detail-skeleton service-detail-skeleton-breadcrumb" />
        <div className="service-detail-skeleton service-detail-skeleton-gallery" />
        <div className="service-detail-skeleton-layout">
          <div className="service-detail-skeleton service-detail-skeleton-copy" />
          <div className="service-detail-skeleton service-detail-skeleton-aside" />
        </div>
      </div>
    </main>
  );
}
