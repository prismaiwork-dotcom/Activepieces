import { t } from 'i18next';
import {
  ChevronDown,
  History,
  Link2,
  ListTodo,
  Package,
  Table2,
  Workflow,
} from 'lucide-react';
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import { useEmbedding } from '@/components/embed-provider';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuthorization } from '@/hooks/authorization-hooks';
import { platformHooks } from '@/hooks/platform-hooks';
import { projectCollectionUtils } from '@/hooks/project-collection';
import { authenticationSession } from '@/lib/authentication-session';
import { cn } from '@/lib/utils';
import { Permission } from '@activepieces/shared';

import { ProjectDashboardPageHeader } from './project-dashboard-page-header';

import { ProjectDashboardLayoutHeaderTab } from '.';

export const ProjectDashboardLayoutHeader = () => {
  const { project } = projectCollectionUtils.useCurrentProject();
  const { platform } = platformHooks.useCurrentPlatform();
  const { checkAccess } = useAuthorization();
  const { embedState } = useEmbedding();
  const location = useLocation();
  const navigate = useNavigate();
  const isEmbedded = embedState.isEmbedded;
  const flowsLink: ProjectDashboardLayoutHeaderTab = {
    to: authenticationSession.appendProjectRoutePrefix('/flows'),
    label: t('Flows'),
    icon: Workflow,
    hasPermission: checkAccess(Permission.READ_FLOW),
    show: true,
  };

  const tablesLink: ProjectDashboardLayoutHeaderTab = {
    to: authenticationSession.appendProjectRoutePrefix('/tables'),
    label: t('Tables'),
    show: platform.plan.tablesEnabled,
    icon: Table2,
    hasPermission: checkAccess(Permission.READ_TABLE),
  };

  const runsLink: ProjectDashboardLayoutHeaderTab = {
    to: authenticationSession.appendProjectRoutePrefix('/runs'),
    label: t('Runs'),
    icon: History,
    hasPermission: checkAccess(Permission.READ_RUN),
    show: true,
  };

  const moreItems: ProjectDashboardLayoutHeaderTab[] = [
    {
      to: authenticationSession.appendProjectRoutePrefix('/connections'),
      label: t('Connections'),
      icon: Link2,
      hasPermission: checkAccess(Permission.READ_APP_CONNECTION),
      show: true,
    },
    {
      to: authenticationSession.appendProjectRoutePrefix('/todos'),
      label: t('Todos'),
      show: !platform.plan.embeddingEnabled,
      icon: ListTodo,
      hasPermission: checkAccess(Permission.READ_TODOS),
    },
    {
      to: authenticationSession.appendProjectRoutePrefix('/releases'),
      icon: Package,
      label: t('Releases'),
      hasPermission:
        project.releasesEnabled &&
        checkAccess(Permission.READ_PROJECT_RELEASE) &&
        !isEmbedded,
      show: project.releasesEnabled,
    },
  ];

  const [pinnedItem, setPinnedItem] =
    useState<ProjectDashboardLayoutHeaderTab | null>(() => {
      const matchedItem = moreItems.find(
        (item) =>
          item.show &&
          item.hasPermission !== false &&
          location.pathname.includes(item.to),
      );
      return matchedItem || null;
    });
  const shownItemsUnderMoreDropdown = moreItems.filter(
    (item) => item.to !== pinnedItem?.to && item.show && item.hasPermission,
  );
  return (
    <div className="flex flex-col gap-1">
      {!isEmbedded && <ProjectDashboardPageHeader />}

    </div>
  );
};

ProjectDashboardLayoutHeader.displayName = 'ProjectDashboardLayoutHeader';

export default ProjectDashboardLayoutHeader;
