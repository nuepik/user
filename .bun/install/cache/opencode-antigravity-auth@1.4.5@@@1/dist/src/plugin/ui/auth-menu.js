import { ANSI } from './ansi';
import { select } from './select';
import { confirm } from './confirm';
function formatRelativeTime(timestamp) {
    if (!timestamp)
        return 'never';
    const days = Math.floor((Date.now() - timestamp) / 86400000);
    if (days === 0)
        return 'today';
    if (days === 1)
        return 'yesterday';
    if (days < 7)
        return `${days}d ago`;
    if (days < 30)
        return `${Math.floor(days / 7)}w ago`;
    return new Date(timestamp).toLocaleDateString();
}
function formatDate(timestamp) {
    if (!timestamp)
        return 'unknown';
    return new Date(timestamp).toLocaleDateString();
}
function getStatusBadge(status) {
    switch (status) {
        case 'active': return `${ANSI.green}[active]${ANSI.reset}`;
        case 'rate-limited': return `${ANSI.yellow}[rate-limited]${ANSI.reset}`;
        case 'expired': return `${ANSI.red}[expired]${ANSI.reset}`;
        default: return '';
    }
}
export async function showAuthMenu(accounts) {
    const items = [
        { label: 'Add new account', value: { type: 'add' } },
        { label: 'Check quotas', value: { type: 'check' } },
        { label: 'Manage accounts (enable/disable)', value: { type: 'manage' } },
        { label: 'Configure models in opencode.json', value: { type: 'configure-models' } },
        ...accounts.map(account => {
            const badge = getStatusBadge(account.status);
            const disabledBadge = account.enabled === false ? ` ${ANSI.red}[disabled]${ANSI.reset}` : '';
            const label = account.email || `Account ${account.index + 1}`;
            const fullLabel = `${label}${badge ? ' ' + badge : ''}${disabledBadge}`;
            return {
                label: fullLabel,
                hint: account.lastUsed ? `used ${formatRelativeTime(account.lastUsed)}` : '',
                value: { type: 'select-account', account },
            };
        }),
        { label: 'Delete all accounts', value: { type: 'delete-all' }, color: 'red' },
    ];
    while (true) {
        const result = await select(items, {
            message: 'Manage accounts',
            subtitle: 'Select account'
        });
        if (!result)
            return { type: 'cancel' };
        if (result.type === 'delete-all') {
            const confirmed = await confirm('Delete ALL accounts? This cannot be undone.');
            if (!confirmed)
                continue;
        }
        return result;
    }
}
export async function showAccountDetails(account) {
    const label = account.email || `Account ${account.index + 1}`;
    const badge = getStatusBadge(account.status);
    const disabledBadge = account.enabled === false ? ` ${ANSI.red}[disabled]${ANSI.reset}` : '';
    console.log('');
    console.log(`${ANSI.bold}Account: ${label}${badge ? ' ' + badge : ''}${disabledBadge}${ANSI.reset}`);
    console.log(`${ANSI.dim}Added: ${formatDate(account.addedAt)}${ANSI.reset}`);
    console.log(`${ANSI.dim}Last used: ${formatRelativeTime(account.lastUsed)}${ANSI.reset}`);
    console.log('');
    while (true) {
        const result = await select([
            { label: 'Back', value: 'back' },
            { label: account.enabled === false ? 'Enable account' : 'Disable account', value: 'toggle', color: account.enabled === false ? 'green' : 'yellow' },
            { label: 'Refresh token', value: 'refresh', color: 'cyan' },
            { label: 'Delete this account', value: 'delete', color: 'red' },
        ], {
            message: 'Account options',
            subtitle: 'Select action'
        });
        if (result === 'delete') {
            const confirmed = await confirm(`Delete ${label}?`);
            if (!confirmed)
                continue;
        }
        if (result === 'refresh') {
            const confirmed = await confirm(`Re-authenticate ${label}?`);
            if (!confirmed)
                continue;
        }
        return result ?? 'cancel';
    }
}
export { isTTY } from './ansi';
//# sourceMappingURL=auth-menu.js.map