import React from 'react';
import { ScrollView, View } from 'react-native';
import RateHeaderSummary from '../components/RateHeaderSummary';
import RateTrendChart from '../components/RateTrendChart';
import RatePuritiesList from '../components/RatePuritiesList';
import RateCalculator from '../components/RateCalculator';
import { globalStyles } from '../styles/themeStyles';
import GoldRateService from "../services/goldRateService";


export default function GoldRateScreen() {
      const goldRates = GoldRateService.getGoldRates();

  return (
    <ScrollView 
      style={globalStyles.scrollView} 
      contentContainerStyle={globalStyles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
       <RateHeaderSummary goldRates={goldRates} />
            <RateTrendChart />
            <RatePuritiesList goldRates={goldRates} />
            <RateCalculator goldRates={goldRates} />
    </ScrollView>
  );
}