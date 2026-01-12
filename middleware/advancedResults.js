const advancedResults = (model, populate) => async (req, res, next) => {
  let query;

  const reqQuery = { ...req.query };

  const removesField = ["select", "sort", "page"];

  removesField.forEach((param) => delete reqQuery[param]);

  let queryStr = JSON.stringify(reqQuery);

  queryStr = queryStr.replace(
    /\b(gt|gte|lt|lte|in)\b/g,
    (match) => `$${match}`
  );
  // console.log(queryStr);
  query = model.find(JSON.parse(queryStr));

  //pagination
  const pageSize = 10;
  const page = Number(req.query.page) || 1;
  const count = await model.countDocuments();

  query = query.limit(pageSize).skip(pageSize * (page - 1));

  //select fields
  if (req.query.select) {
    const fields = req.query.select.split(",").join(" ");
    query = query.select(fields);
  }

  //sorting
  if (req.query.sort) {
    const sortBy = req.query.sort.split(",").join(" ");
    query = query.sort(sortBy);
  }

  if (populate) {
    query = query.populate(populate);
  }

  const results = await query;

  res.AdvancedResults = {
    sucess: true,
    count: results.length,
    page,
    pages: Math.ceil(count / pageSize),
    data: results,
  };

  next();
};

export default advancedResults;
