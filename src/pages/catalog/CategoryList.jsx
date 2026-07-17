import TaxonomyManager from "../../components/catalog/TaxonomyManager";
import { buildFormData } from "../../api/catalog.api";
import {
  useCategories,
  useCreateCategory,
  useUpdateCategory,
  useDeleteCategory,
} from "../../hooks/useCatalog";

function buildPayload(values, file) {
  return buildFormData(values, "image", file);
}

function CategoryList() {
  return (
    <TaxonomyManager
      title="Categories"
      subtitle="Organize products into browsable categories"
      singular="Category"
      plural="categories"
      useList={useCategories}
      useCreate={useCreateCategory}
      useUpdate={useUpdateCategory}
      useDelete={useDeleteCategory}
      hasImage
      imageField="image"
      imageLabel="Image"
      buildPayload={buildPayload}
    />
  );
}

export default CategoryList;
