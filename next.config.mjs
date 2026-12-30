// a report can carry five screenshots, more than the 1 MB a form post is allowed by default
export default {
  experimental: { serverActions: { bodySizeLimit: '2mb' } },
};
