import TaxonomyManager from "../../components/catalog/TaxonomyManager";
import { buildFormData } from "../../api/catalog.api";
import { useBrands, useCreateBrand, useUpdateBrand, useDeleteBrand } from "../../hooks/useCatalog";

function buildPayload(values, file) {
  return buildFormData(values, "logo", file);
}

function BrandList() {
  return (
    <TaxonomyManager
      title="Brands"
      subtitle="Manage the brands carried in your catalog"
      singular="Brand"
      plural="brands"
      useList={useBrands}
      useCreate={useCreateBrand}
      useUpdate={useUpdateBrand}
      useDelete={useDeleteBrand}
      hasImage
      imageField="logo"
      imageLabel="Logo"
      buildPayload={buildPayload}
    />
  );
}

export default BrandList;
