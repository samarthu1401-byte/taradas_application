import React, { useMemo } from "react";
import { Text, View } from "react-native";
import { globalStyles, THEME } from "../styles/themeStyles";
import GoldRateService from "../services/goldRateService";

export default function RateTrendChart() {

const rates = GoldRateService.getGoldRates();
    const chartData = useMemo(() => {

        if (!rates || rates.length === 0) return [];

        // Last 7 days (oldest -> newest)
        const data = [...rates]
            .slice(0, 7)
            .reverse();

        const prices = data.map(item => item.gold24K);

        const min = Math.min(...prices);
        const max = Math.max(...prices);

        // Prevent divide by zero
        const range = Math.max(max - min, 1);

        return data.map((item, index) => ({

            ...item,

            isToday: index === data.length - 1,

            // Magnify differences
            height: 30 + ((item.gold24K - min) / range) * 70,

            label: new Date(item.date).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
            }),

        }));

    }, [rates]);

    if (chartData.length === 0) {
        return null;
    }

    return (

        <View style={globalStyles.chartCard}>

            <Text style={globalStyles.cardLabel}>
                7-DAY PRICE TREND
            </Text>

            <View
                style={[
                    globalStyles.chartContainer,
                    {
                        alignItems: "flex-end",
                        height: 180,
                    },
                ]}
            >

                {chartData.map((item) => (

                    <View
                        key={item.date}
                        style={[
                            globalStyles.chartBarWrapper,
                            {
                                alignItems: "center",
                                flex: 1,
                            },
                        ]}
                    >

                        {/* Price */}

                        <Text
                            style={{
                                fontSize: 10,
                                color: THEME.colors.white,
                                marginBottom: 6,
                                fontWeight: "600",
                            }}
                        >
                            ₹{Math.round(item.gold24K)}
                        </Text>

                        {/* Bar */}

                        <View
                            style={[
                                globalStyles.chartBar,
                                {
                                    height: `${item.height}%`,
                                    backgroundColor: item.isToday
                                        ? THEME.colors.goldPrimary
                                        : "#5A503E",
                                    width: 18,
                                    borderRadius: 8,
                                },
                            ]}
                        />

                        {/* Date */}

                        <Text
                            style={[
                                globalStyles.chartDateText,
                                {
                                    marginTop: 8,
                                    fontSize: 10,
                                },
                            ]}
                        >
                            {item.label}
                        </Text>

                    </View>

                ))}

            </View>

        </View>

    );
}