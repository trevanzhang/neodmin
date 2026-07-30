import assert from 'node:assert/strict';
import { loadEnvConfig } from '@next/env';

async function main(): Promise<void> {
  loadEnvConfig(process.cwd());
  const [
    {
      deleteProductRecord,
      findProductRecord,
      insertProductRecord,
      listProductRecords,
      updateProductRecord
    },
    { closeDatabaseConnection },
    { getDatabaseConfig }
  ] = await Promise.all([
    import('../src/features/products/api/repository'),
    import('../src/lib/database/connection'),
    import('../src/lib/database/config')
  ]);

  let createdId: number | undefined;
  try {
    const marker = `Persistence Check ${Date.now()}`;
    const created = await insertProductRecord({
      name: marker,
      category: 'Electronics',
      price: 123.45,
      description: 'Temporary record used to verify the Product persistence repository.'
    });
    createdId = created.id;
    assert.equal(created.price, 123.45);

    const listed = await listProductRecords({
      page: 1,
      limit: 5,
      search: marker,
      categories: 'Electronics',
      sort: JSON.stringify([{ id: 'price', desc: true }])
    });
    assert.equal(listed.total, 1);
    assert.equal(listed.products[0]?.id, created.id);

    const updated = await updateProductRecord(created.id, {
      name: marker,
      category: 'Books',
      price: 67.89,
      description: 'Updated temporary record used to verify persistent Product mutations.'
    });
    assert.equal(updated?.category, 'Books');
    assert.equal(updated?.price, 67.89);

    const loaded = await findProductRecord(created.id);
    assert.equal(loaded?.category, 'Books');

    assert.equal(await deleteProductRecord(created.id), true);
    createdId = undefined;
    assert.equal(await findProductRecord(created.id), null);

    console.log(`Product persistence check passed (${getDatabaseConfig().provider}).`);
  } finally {
    if (createdId) await deleteProductRecord(createdId);
    await closeDatabaseConnection();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
