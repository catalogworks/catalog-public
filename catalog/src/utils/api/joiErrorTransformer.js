// Gets error object from Joi
// Transforms it into a json object of just errors
const joiErrorTransformer = (errorTemplate, error) => {
  const errors = {};

  // Loop through any errors if they exist
  error.details.forEach((detail) => {
    let { key } = detail.context;
    let message = detail.message;
    if (key in errors) return;
    else errors[key] = message;
  });

  errorTemplate.errors = errors;

  console.log({ errorTemplate });

  return errorTemplate;
};

export default joiErrorTransformer;
