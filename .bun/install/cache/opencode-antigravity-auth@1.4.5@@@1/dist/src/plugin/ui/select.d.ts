export interface MenuItem<T = string> {
    label: string;
    value: T;
    hint?: string;
    disabled?: boolean;
    separator?: boolean;
    color?: 'red' | 'green' | 'yellow' | 'cyan';
}
export interface SelectOptions {
    message: string;
    subtitle?: string;
}
export declare function select<T>(items: MenuItem<T>[], options: SelectOptions): Promise<T | null>;
//# sourceMappingURL=select.d.ts.map