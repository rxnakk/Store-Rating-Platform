import client from './client';

export const getUsers = () => client.get('/admin/users').then(({ data }) => data);
export const getStores = () => client.get('/admin/stores').then(({ data }) => data);
export const getRatings = () => client.get('/admin/ratings').then(({ data }) => data);

export async function getAdminOverview() {
  const [users, stores, ratings] = await Promise.all([getUsers(), getStores(), getRatings()]);
  return { users, stores, ratings };
}
