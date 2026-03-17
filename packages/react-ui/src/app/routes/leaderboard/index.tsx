import { useMutation, useQuery } from '@tanstack/react-query';
import { ColumnDef } from '@tanstack/react-table';
import { t } from 'i18next';
import {
  Activity,
  Clock,
  Clock1,
  Mail,
  Medal,
  Shield,
  Tag,
  User as UserIcon,
  UserPlus,
  Workflow,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';

import { DashboardPageHeader } from '@/app/components/dashboard-page-header';
import LockedFeatureGuard from '@/app/components/locked-feature-guard';
import { ApAvatar } from '@/components/custom/ap-avatar';
import { Button } from '@/components/ui/button';
import { DataTable, RowDataWithActions } from '@/components/ui/data-table';
import { DataTableColumnHeader } from '@/components/ui/data-table/data-table-column-header';
import { TruncatedColumnTextValue } from '@/components/ui/data-table/truncated-column-text-value';
import { FormattedDate } from '@/components/ui/formatted-date';
import { InviteUserDialog } from '@/features/members/component/invite-user/invite-user-dialog';
import { userInvitationApi } from '@/features/members/lib/user-invitation';
import { platformAnalyticsHooks } from '@/features/platform-admin/lib/analytics-hooks';
import { platformUserHooks } from '@/hooks/platform-user-hooks';
import { platformUserApi } from '@/lib/platform-user-api';
import { formatUtils } from '@/lib/utils';
import {
  AnalyticsTimePeriod,
  InvitationType,
  PlatformRole,
  UserInvitation,
  UserStatus,
  UserWithMetaInformation,
} from '@activepieces/shared';

import { DeleteUserAction } from '../platform/users/actions/delete-user-action';
import { EditUserAction } from '../platform/users/actions/edit-user-action';
import { ToggleUserStatusAction } from '../platform/users/actions/toggle-user-status-action';

export type UserRowData =
  | {
    id: string;
    type: 'user';
    data: UserWithMetaInformation;
    stats?: {
      flowCount: number;
      minutesSaved: number;
      rank: number;
    };
  }
  | {
    id: string;
    type: 'invitation';
    data: UserInvitation;
    stats?: null;
  };

const getRankIcon = (index: number) => {
  if (index === 0) return <Medal className="w-5 h-5 text-yellow-500" />;
  if (index === 1) return <Medal className="w-5 h-5 text-gray-400" />;
  if (index === 2) return <Medal className="w-5 h-5 text-amber-600" />;
  return null;
};

const createHybridColumns = (): ColumnDef<RowDataWithActions<UserRowData>>[] => [
  {
    accessorKey: 'rank',
    size: 80,
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title={t('Rank')} icon={Medal} />
    ),
    cell: ({ row }) => {
      if (row.original.type === 'invitation' || !row.original.stats) {
        return <div className="text-muted-foreground pl-2">-</div>;
      }
      const rank = row.original.stats.rank;
      const rankIcon = getRankIcon(rank);
      return (
        <div className="flex items-center gap-2 shrink-0 pl-2">
          {rankIcon && <div>{rankIcon}</div>}
          <span className="text-sm text-foreground">#{rank + 1}</span>
        </div>
      );
    },
    enableSorting: true,
    sortingFn: (rowA, rowB) => {
      const rankA = rowA.original.stats?.rank ?? 999999;
      const rankB = rowB.original.stats?.rank ?? 999999;
      return rankA - rankB;
    },
  },
  {
    accessorKey: 'user',
    size: 250,
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title={t('User')} icon={UserIcon} />
    ),
    cell: ({ row }) => {
      if (row.original.type === 'invitation') {
        const email = row.original.data.email;
        return (
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 bg-muted rounded-full flex items-center justify-center">
              <UserIcon className="h-5 w-5 text-muted-foreground" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-medium text-muted-foreground">{t('Pending Invitation')}</span>
              <span className="text-xs text-muted-foreground">{email}</span>
            </div>
          </div>
        );
      }
      const user = row.original.data;
      return (
        <div className="flex items-center gap-3">
          <ApAvatar
            id={user.id}
            size="medium"
            includeAvatar={true}
            includeName={false}
          />
          <div className="flex flex-col">
            <span className="text-sm font-medium">{user.firstName} {user.lastName}</span>
            <span className="text-xs text-muted-foreground">{user.email}</span>
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: 'flowCount',
    size: 120,
    header: ({ column }) => (
      <DataTableColumnHeader
        column={column}
        title={t('Active Flows')}
        icon={Workflow}
      />
    ),
    cell: ({ row }) => {
      if (row.original.type === 'invitation' || !row.original.stats) {
        return <div className="text-muted-foreground">-</div>;
      }
      return <div className="text-left font-medium">{row.original.stats.flowCount}</div>;
    },
    sortingFn: (rowA, rowB) => {
      const valA = rowA.original.stats?.flowCount ?? -1;
      const valB = rowB.original.stats?.flowCount ?? -1;
      return valA - valB;
    },
  },
  {
    accessorKey: 'minutesSaved',
    size: 150,
    header: ({ column }) => (
      <DataTableColumnHeader
        column={column}
        title={t('Time Saved')}
        icon={Clock}
      />
    ),
    cell: ({ row }) => {
      if (row.original.type === 'invitation' || !row.original.stats) {
        return <div className="text-muted-foreground">-</div>;
      }
      return (
        <div className="text-left font-medium">
          {formatUtils.formatToHoursAndMinutes(row.original.stats.minutesSaved)}
        </div>
      );
    },
    sortingFn: (rowA, rowB) => {
      const valA = rowA.original.stats?.minutesSaved ?? -1;
      const valB = rowB.original.stats?.minutesSaved ?? -1;
      return valA - valB;
    },
  },
  {
    accessorKey: 'role',
    size: 120,
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title={t('Role')} icon={Shield} />
    ),
    cell: ({ row }) => {
      const platformRole =
        row.original.type === 'user'
          ? row.original.data.platformRole
          : row.original.data.platformRole;

      return (
        <div className="text-left text-sm">
          {platformRole === PlatformRole.ADMIN
            ? t('Admin')
            : platformRole === PlatformRole.OPERATOR
              ? t('Operator')
              : t('Member')}
        </div>
      );
    },
  },
  {
    accessorKey: 'status',
    size: 120,
    header: ({ column }) => (
      <DataTableColumnHeader
        column={column}
        title={t('Status')}
        icon={Activity}
      />
    ),
    cell: ({ row }) => {
      if (row.original.type === 'invitation') {
        return <div className="text-left text-orange-700 font-medium text-sm">{t('Pending')}</div>;
      }
      return (
        <div className="text-left text-sm">
          {row.original.data.status === UserStatus.ACTIVE
            ? t('Activated')
            : t('Deactivated')}
        </div>
      );
    },
  },
  {
    accessorKey: 'lastActive',
    size: 150,
    header: ({ column }) => (
      <DataTableColumnHeader
        column={column}
        title={t('Last Active')}
        icon={Clock1}
      />
    ),
    cell: ({ row }) => {
      if (row.original.type === 'invitation') {
        return <div className="text-muted-foreground">-</div>;
      }
      return row.original.data.lastActiveDate ? (
        <div className="text-left text-sm">
          <FormattedDate date={new Date(row.original.data.lastActiveDate)} />
        </div>
      ) : (
        <div className="text-muted-foreground text-sm">-</div>
      );
    },
  },
];

export default function LeaderboardPage() {
  const [inviteOpen, setInviteOpen] = useState(false);
  const timePeriod = AnalyticsTimePeriod.ALL_TIME; // Default to all time for user list

  const {
    data: usersData,
    isLoading: usersLoading,
    refetch: refetchUsers,
  } = platformUserHooks.useUsers();

  const {
    data: invitationsData,
    isLoading: invitationsLoading,
    refetch: refetchInvitations,
  } = useQuery<UserInvitation[]>({
    queryFn: () => {
      return userInvitationApi
        .list({
          type: InvitationType.PLATFORM,
          cursor: undefined,
          limit: 100,
          projectId: null,
        })
        .then((res) => res.data);
    },
    queryKey: ['platform-invitations'],
    staleTime: 0,
  });

  // Fetch Analytics Stats
  const { data: usersLeaderboardData, isLoading: isStatsLoading } =
    platformAnalyticsHooks.useUsersLeaderboard(timePeriod);

  const refetch = () => {
    refetchUsers();
    refetchInvitations();
  };

  const combinedData: UserRowData[] = useMemo(() => {
    // 1. Create a map of analytics stats
    const statsMap = new Map();
    if (usersLeaderboardData) {
      usersLeaderboardData.forEach((item, index) => {
        statsMap.set(item.userId, { ...item, rank: index });
      });
    }

    const users: UserRowData[] =
      usersData?.data?.map((user) => ({
        id: user.id,
        type: 'user' as const,
        data: user,
        stats: statsMap.get(user.id) || { flowCount: 0, minutesSaved: 0, rank: 999 }, // Default stats
      })) ?? [];

    const pendingInvitations: UserRowData[] =
      invitationsData?.map((invitation) => ({
        id: invitation.id,
        type: 'invitation' as const,
        data: invitation,
        stats: null,
      })) ?? [];

    // Sort by Rank primarily for users, then invitations at the bottom
    const allUsers = [...users, ...pendingInvitations];
    return allUsers.sort((a, b) => {
      const rankA = a.stats?.rank ?? 9999;
      const rankB = b.stats?.rank ?? 9999;
      return rankA - rankB;
    });

  }, [usersData, invitationsData, usersLeaderboardData]);

  const isLoading = usersLoading || invitationsLoading || isStatsLoading;

  const { mutate: deleteUser, isPending: isDeleting } = useMutation({
    mutationKey: ['delete-user'],
    mutationFn: async (userId: string) => {
      await platformUserApi.delete(userId);
    },
    onSuccess: () => {
      refetch();
      toast.success(t('User deleted successfully'), {
        duration: 3000,
      });
    },
  });

  const { mutate: deleteInvitation, isPending: isDeletingInvitation } =
    useMutation({
      mutationKey: ['delete-invitation'],
      mutationFn: async (invitationId: string) => {
        await userInvitationApi.delete(invitationId);
      },
      onSuccess: () => {
        refetch();
        toast.success(t('Invitation deleted successfully'), {
          duration: 3000,
        });
      },
    });

  const { mutate: updateUserStatus, isPending: isUpdatingStatus } = useMutation(
    {
      mutationFn: async (data: { userId: string; status: UserStatus }) => {
        await platformUserApi.update(data.userId, {
          status: data.status,
        });
        return {
          userId: data.userId,
          status: data.status,
        };
      },
      onSuccess: (data) => {
        refetch();
        toast.success(
          data.status === UserStatus.ACTIVE
            ? t('User activated successfully')
            : t('User deactivated successfully'),
          {
            duration: 3000,
          },
        );
      },
    },
  );

  const handleDelete = (id: string, isInvitation: boolean) => {
    if (isInvitation) {
      deleteInvitation(id);
    } else {
      deleteUser(id);
    }
  };

  const handleToggleStatus = (userId: string, currentStatus: UserStatus) => {
    updateUserStatus({
      userId,
      status:
        currentStatus === UserStatus.ACTIVE
          ? UserStatus.INACTIVE
          : UserStatus.ACTIVE,
    });
  };

  const columns = useMemo(() => createHybridColumns(), []);

  return (
    <LockedFeatureGuard
      featureKey="USERS"
      locked={false}
      lockTitle={t('Unlock Users')}
      lockDescription={t('Manage your users and their access to your projects')}
    >
      <div className="flex flex-col w-full">
        <DashboardPageHeader
          title={t('Users')}
          description={t(
            'Manage users, view their activity rank, and handle invitations.',
          )}
        >
          <Button
            className="gap-2"
            size="sm"
            onClick={() => setInviteOpen(true)}
          >
            <UserPlus className="w-4 h-4" />
            <span className="text-sm font-medium">{t('Invite')}</span>
          </Button>
        </DashboardPageHeader>
        <DataTable
          emptyStateTextTitle={t('No users found')}
          emptyStateTextDescription={t('Start inviting users to your project')}
          emptyStateIcon={<UserIcon className="size-14" />}
          columns={columns}
          page={{
            data: combinedData,
            next: usersData?.next || null,
            previous: usersData?.previous || null,
          }}
          hidePagination={true}
          isLoading={isLoading}
          actions={[
            (row) => <EditUserAction row={row} onUpdate={refetch} />,
            (row) => (
              <ToggleUserStatusAction
                row={row}
                isUpdatingStatus={isUpdatingStatus}
                onToggleStatus={handleToggleStatus}
              />
            ),
            (row) => (
              <DeleteUserAction
                row={row}
                isDeleting={isDeleting || isDeletingInvitation}
                onDelete={handleDelete}
              />
            ),
          ]}
        />
      </div>
      <InviteUserDialog
        open={inviteOpen}
        setOpen={setInviteOpen}
        onInviteSuccess={refetch}
      />
    </LockedFeatureGuard>
  );
}

