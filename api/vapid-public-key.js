const VAPID_PUBLIC_KEY = process.env.VAPID_PUBLIC_KEY || 'BFx5SVi9pEZ3JtUt5L8gX2IhlVpUxZxI1KUr8U-As_PU5xs_loxQscyju5oFjNaUnDdBPghNrmrjb1zzxXf4mJI';

module.exports = (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.status(200).json({ publicKey: VAPID_PUBLIC_KEY });
};
