import { Service, signal, computed } from '@angular/core';
import { language } from '../languages/language';
import { languageLegalNotice } from '../languages/language-legal-notice';
import { languagePrivacyPolicy } from '../languages/language-privacy-policy';

export type LanguageCode = 'en' | 'de';

@Service()
export class LanguageService {
    readonly currentLanguage = signal<LanguageCode>(
        localStorage.getItem('language') === 'de' ? 'de' : 'en'
    );

    readonly texts = computed(() => language[this.currentLanguage()]);
    readonly legalNotice = computed(() => languageLegalNotice[this.currentLanguage()]);
    readonly privacyPolicy = computed(() => languagePrivacyPolicy[this.currentLanguage()]);

    setLanguage(value: LanguageCode): void {
        this.currentLanguage.set(value);
        localStorage.setItem('language', value);
    }

    categoryLabel(value: string): string {
        const categories = this.texts().categories;

        if (value === 'Technical Task') return categories.technicalTask;
        if (value === 'User Story') return categories.userStory;

        return value;
    }

    categoryValue(value: string): string {
        const categories = this.texts().categories;

        if (value === categories.technicalTask) return 'Technical Task';
        if (value === categories.userStory) return 'User Story';

        return value;
    }

    statusLabel(value: string): string {
        const status = this.texts().status;

        switch (value.trim().toLowerCase()) {
            case 'to do':
            case 'to-do':
            case 'todo': return status.todo;
            case 'in progress':
            case 'in-progress':
            case 'inprogress':
            case 'progress': return status.inProgress;
            case 'await feedback':
            case 'awaiting feedback':
            case 'await-feedback':
            case 'awaitfeedback':
            case 'await': return status.awaitFeedback;
            case 'done': return status.done;
            default: return value;
        }
    }

    priorityLabel(value: string): string {
        const priority = this.texts().priority;

        switch (value.trim().toLowerCase()) {
            case 'urgent': return priority.urgent;
            case 'medium': return priority.medium;
            case 'low': return priority.low;
            default: return value;
        }
    }

    summaryLabel(value: string | null | undefined): string {
        if (value == null) return '';

        const summary = this.texts().summary;
        const suffix = value.match(/[,!]+$/)?.[0] ?? '';
        const label = value.trim().replace(/[,!]+$/, '').toLowerCase();

        switch (label) {
            case 'good morning': return summary.goodMorning + suffix;
            case 'good afternoon': return summary.goodAfternoon + suffix;
            case 'good evening': return summary.goodEvening + suffix;
            case 'good night': return summary.goodNight + suffix;
            case 'upcoming deadline': return summary.upcomingDeadline;
            case 'no upcoming deadline':
            case 'no upcoming deadlines': return summary.noUpcomingDeadline;
            case 'no deadline': return summary.noDeadline;
            default: return value;
        }
    }

    dateLabel(value: string | null | undefined): string {
        if (value == null) return '';
        if (this.currentLanguage() === 'en') return value;

        const parts = this.parseDateParts(value);

        if (!parts) return this.summaryLabel(value);

        const { year, month, day } = parts;
        const date = new Date(year, month, day);

        if (!this.isValidDate(date, year, month, day)) return value;

        return new Intl.DateTimeFormat('de-DE', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        }).format(date);
    }

    private parseDateParts(value: string): {
        year: number;
        month: number;
        day: number;
    } | null {
        const monthFirst = value.trim().match(/^([A-Za-z]+)\s+(\d{1,2}),?\s+(\d{4})$/);
        const dayFirst = value.trim().match(/^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/);

        const monthName = monthFirst?.[1] ?? dayFirst?.[2];
        const day = Number(monthFirst?.[2] ?? dayFirst?.[1]);
        const year = Number(monthFirst?.[3] ?? dayFirst?.[3]);
        const month = this.getMonthIndex(monthName);

        if (month < 0 || !Number.isInteger(day) || !Number.isInteger(year)) {
            return null;
        }

        return { year, month, day };
    }

    private getMonthIndex(monthName: string | undefined): number {
        if (!monthName) return -1;

        const months = [
            'January', 'February', 'March',
            'April', 'May', 'June',
            'July', 'August', 'September',
            'October', 'November', 'December'
        ];

        const name = monthName.toLowerCase();

        return months.findIndex(month =>
            month.toLowerCase() === name ||
            month.slice(0, 3).toLowerCase() === name
        );
    }

    private isValidDate(
        date: Date,
        year: number,
        month: number,
        day: number
    ): boolean {
        return date.getFullYear() === year &&
            date.getMonth() === month &&
            date.getDate() === day;
    }
}
