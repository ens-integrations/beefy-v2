import type { Address } from 'viem';
import { getEnsAddress, getEnsName } from 'viem/actions';
import type { ChainId } from '../../../../entities/chain.ts';
import { rpcClientManager } from '../../../rpc-contract/rpc-manager.ts';
import type { AllChainsFromTldToChain } from '../../types.ts';
import { normalizeAddress, normalizeDomain } from '../../utils.ts';
import type { tldToChain } from './tlds.ts';

// https://docs.ens.domains/resolvers/universal
// Entry must exist for each chain present in tldToChain
const universalResolverAddresses: Partial<Record<ChainId, Address>> = {
  ethereum: '0xeEeEEEeE14D718C2B47D9923Deab1335E144EeEe',
} satisfies Record<AllChainsFromTldToChain<typeof tldToChain>, Address>;

/**
 * Lookup the address for a domain name
 */
export async function domainToAddress(
  domain: string,
  chainId: ChainId
): Promise<Address | undefined> {
  const name = normalizeDomain(domain);
  const universalResolverAddress = universalResolverAddresses[chainId];
  if (!universalResolverAddress) {
    return undefined;
  }

  const client = rpcClientManager.getBatchClient(chainId);
  try {
    const resolved = await getEnsAddress(client, { name, universalResolverAddress });
    return normalizeAddress(resolved);
  } catch {
    return undefined;
  }
}

/**
 * Lookup the primary domain name for an address
 * @dev only returns a domain that resolves back to the address
 */
export async function addressToDomain(
  address: Address,
  chainId: ChainId
): Promise<string | undefined> {
  const universalResolverAddress = universalResolverAddresses[chainId];
  if (!universalResolverAddress) {
    return undefined;
  }

  const client = rpcClientManager.getBatchClient(chainId);
  try {
    const domain = await getEnsName(client, { address, universalResolverAddress });
    return domain || undefined;
  } catch {
    return undefined;
  }
}
