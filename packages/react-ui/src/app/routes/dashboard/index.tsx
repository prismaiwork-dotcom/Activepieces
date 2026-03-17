import {
    Calendar,
    CheckCircle,
    Clock,
    Download,
    DollarSign,
    TrendingUp,
    Activity,
    MoreVertical,
} from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { userHooks } from '@/hooks/user-hooks';
import { Badge } from '@/components/ui/badge';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export const DashboardPage = () => {
    const { t } = useTranslation();
    const { data: user } = userHooks.useCurrentUser();
    const navigate = useNavigate();
    const [timePeriod, setTimePeriod] = useState('30d');

    // Mock Data for "Performance Overview"
    const quickStats = [
        {
            label: t('Hours Saved'),
            value: '482 hrs',
            icon: Clock,
            color: 'text-indigo-600',
            bg: 'bg-indigo-100',
        },
        {
            label: t('Estimated ROI'),
            value: '$14,500',
            icon: DollarSign,
            color: 'text-emerald-600',
            bg: 'bg-emerald-100',
        },
        {
            label: t('Total Tasks'),
            value: '12,400',
            icon: CheckCircle,
            color: 'text-blue-600',
            bg: 'bg-blue-100',
        },
        {
            label: t('Success Rate'),
            value: '99.8%',
            icon: TrendingUp,
            color: 'text-purple-600',
            bg: 'bg-purple-100',
        },
    ];

    const topConnectors = [
        { name: 'Slack', count: '4,281 triggers', percent: 85, color: 'bg-indigo-600' },
        { name: 'HubSpot', count: '3,120 triggers', percent: 60, color: 'bg-indigo-500' },
        { name: 'Gmail', count: '2,840 triggers', percent: 55, color: 'bg-indigo-500' },
        { name: 'Salesforce', count: '1,950 triggers', percent: 40, color: 'bg-indigo-400' },
        { name: 'Notion', count: '1,210 triggers', percent: 25, color: 'bg-indigo-400' },
    ];

    const recentFlows = [
        { name: 'Email to CRM Sync', efficiency: '12 hrs saved / mo', status: 'Running', icon: 'M' },
        { name: 'Stripe to Slack Alerts', efficiency: '4 hrs saved / mo', status: 'Done', icon: 'S' },
        { name: 'Database Backup', efficiency: '22 hrs saved / mo', status: 'Done', icon: 'D' },
    ];

    return (
        <div className="flex flex-col gap-8 p-8 h-full overflow-y-auto w-full max-w-[1600px] mx-auto">
            {/* Header Section */}
            <div className="flex flex-col gap-2">
                <div className="flex justify-between items-start">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">
                            {t('Welcome back')}, {user?.firstName}
                        </h1>
                        <p className="text-muted-foreground mt-1">
                            {t('Performance Overview: ROI and Efficiency analytics for PR1SM automations.')}
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <Select value={timePeriod} onValueChange={setTimePeriod}>
                            <SelectTrigger className="w-[140px] bg-background">
                                <Calendar className="w-4 h-4 mr-2 text-muted-foreground" />
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="7d">{t('Last 7 Days')}</SelectItem>
                                <SelectItem value="30d">{t('Last 30 Days')}</SelectItem>
                                <SelectItem value="90d">{t('Last 3 Months')}</SelectItem>
                            </SelectContent>
                        </Select>
                        <Button className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm">
                            <Download className="w-4 h-4 mr-2" />
                            {t('Export Report')}
                        </Button>
                    </div>
                </div>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                {quickStats.map((stat, i) => (
                    <Card key={i} className="shadow-sm border-border/50">
                        <CardContent className="p-6 flex items-center gap-4">
                            <div className={`p-3 rounded-full ${stat.bg} ${stat.color}`}>
                                <stat.icon className="w-6 h-6" />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
                                <h3 className="text-2xl font-bold tracking-tight mt-0.5">{stat.value}</h3>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Main Content Grid: Top Connectors + Recent Flows */}
            <Card className="shadow-sm border-border/50">
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle className="text-lg font-semibold">{t('Top Connectors')}</CardTitle>
                        <Button variant="ghost" size="sm" className="text-blue-600 font-medium text-xs uppercase tracking-wide">
                            {t('Live Updates')}
                        </Button>
                    </div>
                    <p className="text-sm text-muted-foreground">{t('Distribution of automated triggers by application')}</p>
                </CardHeader>
                <CardContent className="space-y-6 pt-2">
                    {topConnectors.map((connector, i) => (
                        <div key={i} className="space-y-2">
                            <div className="flex justify-between text-sm">
                                <span className="font-medium text-foreground">{connector.name}</span>
                                <span className="text-muted-foreground">{connector.count}</span>
                            </div>
                            <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                                <div
                                    className={`h-full rounded-full ${connector.color}`}
                                    style={{ width: `${connector.percent}%` }}
                                />
                            </div>
                        </div>
                    ))}
                </CardContent>
            </Card>

            <Card className="shadow-sm border-border/50">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-lg font-semibold">{t('Recent Flows Performance')}</CardTitle>
                    <Button variant="ghost" className="text-sm text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50">
                        {t('View all')}
                    </Button>
                </CardHeader>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader className="bg-muted/30">
                            <TableRow>
                                <TableHead className="pl-6 uppercase text-xs font-semibold text-muted-foreground">{t('Flow Name')}</TableHead>
                                <TableHead className="uppercase text-xs font-semibold text-muted-foreground">{t('Efficiency')}</TableHead>
                                <TableHead className="uppercase text-xs font-semibold text-muted-foreground">{t('Status')}</TableHead>
                                <TableHead className="text-right pr-6 uppercase text-xs font-semibold text-muted-foreground">{t('Actions')}</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {recentFlows.map((flow, i) => (
                                <TableRow key={i} className="hover:bg-muted/20">
                                    <TableCell className="pl-6 py-4 font-medium">
                                        <div className="flex items-center gap-3">
                                            <div className="h-8 w-8 rounded bg-slate-100 flex items-center justify-center text-slate-500">
                                                {i === 0 ? <MailIcon className="w-4 h-4" /> : i === 1 ? <DollarSign className="w-4 h-4" /> : <Activity className="w-4 h-4" />}
                                            </div>
                                            {flow.name}
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-muted-foreground">{flow.efficiency}</TableCell>
                                    <TableCell>
                                        <Badge variant="outline" className={`${flow.status === 'Running' ? 'bg-blue-100 text-blue-700 hover:bg-blue-100' : 'bg-green-100 text-green-700 hover:bg-green-100'} px-2.5 py-0.5 rounded-full font-medium border-0`}>
                                            {flow.status === 'Running' && <Activity className="w-3 h-3 mr-1.5 animate-pulse" />}
                                            {flow.status === 'Done' && <CheckCircle className="w-3 h-3 mr-1.5" />}
                                            {flow.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right pr-6">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                                    <MoreVertical className="w-4 h-4 text-muted-foreground" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuItem>{t('View Details')}</DropdownMenuItem>
                                                <DropdownMenuItem>{t('Analytics')}</DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
};

function MailIcon(props: React.SVGProps<SVGSVGElement>) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <rect width="20" height="16" x="2" y="4" rx="2" />
            <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
        </svg>
    )
}
