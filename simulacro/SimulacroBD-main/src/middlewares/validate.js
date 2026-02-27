function validate(schema) {
  return function validator(req, _res, next) {
    const result = schema.safeParse({
      params: req.params,
      query: req.query,
      body: req.body,
      file: req.file,
    });

    if (!result.success) {
      return next(result.error);
    }

    req.params = result.data.params || req.params;
    req.query = result.data.query || req.query;
    req.body = result.data.body || req.body;
    req.file = result.data.file || req.file;

    return next();
  };
}

module.exports = {
  validate,
};
