// Verify the token against the known project before trusting either saved ID.
async function verifyVercelProject() {
  const { VERCEL_ORG_ID, VERCEL_PROJECT_ID, VERCEL_TOKEN } = process.env;
  if (!VERCEL_TOKEN || !VERCEL_PROJECT_ID || !VERCEL_ORG_ID) {
    throw new Error('Missing Vercel credentials');
  }

  const response = await fetch(
    'https://api.vercel.com/v9/projects/kfseanalysis?slug=kfse-analysis',
    {
      headers: { Authorization: `Bearer ${VERCEL_TOKEN}` },
      redirect: 'error',
      signal: AbortSignal.timeout(20000),
    },
  );
  if (!response.ok) {
    const { error } = await response.json().catch(() => ({}));
    if (error?.invalidToken) throw new Error('Invalid Vercel token');
    if (error?.expiredToken) throw new Error('Expired Vercel token');
    throw new Error(
      `Unable to access KFSEAnalysis on Vercel (HTTP ${response.status})`,
    );
  }

  const project = await response.json();
  if (project.id !== VERCEL_PROJECT_ID)
    throw new Error('Check VERCEL_PROJECT_ID');
  if (project.accountId !== VERCEL_ORG_ID)
    throw new Error('Check VERCEL_ORG_ID');
  console.log('Vercel project and team verified.');
}

verifyVercelProject().catch((err) => {
  console.error(err.message);
  process.exitCode = 1;
});
