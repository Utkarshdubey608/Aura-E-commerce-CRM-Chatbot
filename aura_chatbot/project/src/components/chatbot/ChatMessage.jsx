import { motion } from 'framer-motion';
import { Star, ShoppingCart, TrendingUp, TrendingDown, Award, Clock, Users, CheckCircle, AlertCircle } from 'lucide-react';

function ChatMessage({ message }) {
  const { sender, text, timestamp, attachment } = message;
  const isBot = sender === 'bot';
  
  const formattedTime = new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: 'numeric',
    hour12: true
  }).format(new Date(timestamp));

  // Try to parse bot response as JSON for structured data
  const parseResponse = (text) => {
    if (typeof text === 'object') return text;
    try {
      return JSON.parse(text);
    } catch {
      return { type: 'text', message: text };
    }
  };

  const renderStars = (rating, size = 'w-4 h-4') => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    
    for (let i = 0; i < fullStars; i++) {
      stars.push(<Star key={i} className={`${size} fill-yellow-400 text-yellow-400`} />);
    }
    if (hasHalfStar) {
      stars.push(<Star key="half" className={`${size} fill-yellow-400 text-yellow-400 opacity-50`} />);
    }
    for (let i = stars.length; i < 5; i++) {
      stars.push(<Star key={i} className={`${size} text-gray-300`} />);
    }
    return stars;
  };

  const formatPrice = (price) => {
    if (typeof price === 'number') {
      return `₹${price.toLocaleString('en-IN')}`;
    }
    return price;
  };

  const renderProductCard = (product, index) => (
    <motion.div
      key={index}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="backdrop-blur-lg bg-white/20 rounded-2xl p-5 border border-white/30 hover:bg-white/30 transition-all duration-300 shadow-lg hover:shadow-xl"
    >
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1">
          <h3 className="font-semibold text-gray-800 mb-1">{product.name}</h3>
          <div className="flex items-center gap-2 mb-2">
            <div className="flex items-center">
              {renderStars(product.rating)}
              <span className="ml-1 text-sm text-gray-600">
                {product.rating} ({product.reviews_count} reviews)
              </span>
            </div>
          </div>
        </div>
        {product.rank && (
          <div className="backdrop-blur-md bg-blue-500/20 border border-blue-300/30 text-blue-800 text-xs font-bold px-3 py-1 rounded-full">
            #{product.rank}
          </div>
        )}
      </div>
      
      <div className="flex justify-between items-center mb-3">
        <div className="text-2xl font-bold text-green-600">
          {formatPrice(product.price)}
        </div>
        {product.badge && (
          <span className={`backdrop-blur-md px-3 py-1 rounded-full text-xs font-medium border ${
            product.badge === 'Premium Choice' ? 'bg-purple-500/20 border-purple-300/30 text-purple-800' :
            product.badge === 'Best Value' ? 'bg-green-500/20 border-green-300/30 text-green-800' :
            'bg-blue-500/20 border-blue-300/30 text-blue-800'
          }`}>
            {product.badge}
          </span>
        )}
      </div>

      {product.specs && (
        <div className="mb-3">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Specifications</h4>
          <div className="backdrop-blur-sm bg-white/10 rounded-xl p-3 border border-white/20">
            <div className="grid grid-cols-2 gap-2 text-xs text-gray-600">
              {Object.entries(product.specs).map(([key, value]) => (
                <div key={key} className="flex justify-between">
                  <span className="capitalize">{key}:</span>
                  <span className="font-medium">{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {product.features && product.features.length > 0 && (
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-2">Key Features</h4>
          <div className="flex flex-wrap gap-2">
            {product.features.slice(0, 3).map((feature, idx) => (
              <span key={idx} className="backdrop-blur-sm bg-gray-500/10 border border-gray-300/20 text-gray-700 text-xs px-2 py-1 rounded-lg">
                {feature}
              </span>
            ))}
            {product.features.length > 3 && (
              <span className="text-xs text-gray-500">+{product.features.length - 3} more</span>
            )}
          </div>
        </div>
      )}
    </motion.div>
  );

  const renderComparisonCard = (data) => (
    <div className="space-y-4">
      <div className="text-center mb-4">
        <h3 className="text-lg font-bold text-gray-800 mb-2">{data.title}</h3>
        {data.winner !== "Tie" && (
          <div className="inline-flex items-center backdrop-blur-md bg-green-500/20 border border-green-300/30 text-green-200 px-4 py-2 rounded-full text-sm font-medium">
            <Award className="w-4 h-4 mr-1" />
            Winner: {data.winner}
          </div>
        )}
      </div>
      
      <div className="grid md:grid-cols-2 gap-4">
        {data.products.map((product, index) => (
          <div key={index} className={`relative ${data.winner === product.name ? 'ring-2 ring-green-400/60' : ''}`}>
            {renderProductCard(product, index)}
            {data.winner === product.name && (
              <div className="absolute -top-2 -right-2 backdrop-blur-md bg-green-500/80 border border-green-300/30 text-white rounded-full w-10 h-10 flex items-center justify-center shadow-lg">
                <Award className="w-5 h-5" />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  const renderPriceAnalysis = (data) => (
    <div className="backdrop-blur-xl bg-gradient-to-r from-blue-500/10 to-indigo-500/10 rounded-2xl p-6 border border-blue-300/30 shadow-lg">
      <div className="flex items-center mb-4">
        <TrendingUp className="w-6 h-6 text-blue-600 mr-2" />
        <h3 className="text-lg font-bold text-gray-800">Price Analysis</h3>
      </div>
      
      <div className="mb-4">
        <h4 className="font-semibold text-gray-800 mb-2">{data.product_name}</h4>
        <div className="grid grid-cols-2 gap-4">
          <div className="backdrop-blur-md bg-white/20 rounded-xl p-4 border border-white/30">
            <div className="text-sm text-gray-600">Current Price</div>
            <div className="text-xl font-bold text-blue-600">{formatPrice(data.current_price)}</div>
          </div>
          
          {!data.is_lowest && (
            <div className="backdrop-blur-md bg-white/20 rounded-xl p-4 border border-white/30">
              <div className="text-sm text-gray-600">Lowest Price</div>
              <div className="text-xl font-bold text-green-600">{formatPrice(data.lowest_price)}</div>
              <div className="text-xs text-gray-500">{data.lowest_price_date}</div>
            </div>
          )}
        </div>
      </div>

      {data.is_lowest ? (
        <div className="flex items-center backdrop-blur-md bg-green-500/20 border border-green-300/30 text-green-800 p-4 rounded-xl">
          <CheckCircle className="w-5 h-5 mr-2" />
          <span className="font-medium">This is the lowest price on record!</span>
        </div>
      ) : (
        <div className="backdrop-blur-md bg-yellow-500/20 border border-yellow-300/30 rounded-xl p-4">
          <div className="flex items-center mb-2">
            <TrendingDown className="w-5 h-5 text-yellow-600 mr-2" />
            <span className="font-medium text-yellow-800">Better Deal Available</span>
          </div>
          <div className="text-sm text-yellow-700">
            You could save <strong>{formatPrice(data.savings)}</strong> ({data.savings_percentage}%)
            compared to the lowest recorded price.
          </div>
        </div>
      )}
    </div>
  );

  const renderReviewSummary = (data) => (
    <div className="backdrop-blur-xl bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-2xl p-6 border border-purple-300/30 shadow-lg">
      <div className="flex items-center mb-4">
        <Users className="w-6 h-6 text-purple-600 mr-2" />
        <h3 className="text-lg font-bold text-gray-800">Review Summary</h3>
      </div>
      
      <div className="mb-4">
        <h4 className="font-semibold text-gray-800 mb-3">{data.product_name}</h4>
        
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="backdrop-blur-md bg-white/20 rounded-xl p-4 border border-white/30">
            <div className="flex items-center justify-center">
              <div className="text-3xl font-bold text-purple-600">{data.average_rating}</div>
              <div className="ml-2">
                <div className="flex">{renderStars(data.average_rating)}</div>
                <div className="text-xs text-gray-600">{data.total_reviews} reviews</div>
              </div>
            </div>
          </div>
          
          <div className="backdrop-blur-md bg-white/20 rounded-xl p-4 border border-white/30">
            <div className="text-xs text-gray-600 mb-2">Rating Distribution</div>
            {Object.entries(data.rating_distribution).reverse().map(([stars, count]) => (
              <div key={stars} className="flex items-center text-xs mb-1">
                <span className="w-3">{stars}★</span>
                <div className="flex-1 bg-gray-300/30 rounded-full h-2 mx-2">
                  <div 
                    className="bg-purple-500/70 h-2 rounded-full" 
                    style={{ width: `${(count / data.total_reviews) * 100}%` }}
                  ></div>
                </div>
                <span className="w-6 text-right">{count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {data.has_detailed_summary && (
        <div className="backdrop-blur-md bg-white/20 rounded-xl p-5 border border-white/30">
          <h5 className="font-medium text-gray-800 mb-3">Customer Insights</h5>
            {(() => {
              console.log("SUMMARY:", data.summary);

              let summaryJson;
              try {
                if (typeof data.summary === 'string') {
                  // Clean the JSON string by removing extra whitespace and fixing quotes
                  let cleanedSummary = data.summary.trim();
                  // If it starts with ```json, remove the markdown wrapper
                  if (cleanedSummary.startsWith('```json')) {
                    cleanedSummary = cleanedSummary.replace(/```json\s*/, '').replace(/```\s*$/, '');
                  }
                  summaryJson = JSON.parse(cleanedSummary);
                } else {
                  summaryJson = data.summary;
                }
              } catch (e) {
                console.error('JSON parsing error:', e);
                console.log('Raw summary data:', data.summary);
                summaryJson = null;
              }

              return summaryJson ? (
                        <div className="space-y-4">
                          
                          <div className="grid gap-4 md:grid-rows-2">
                            <div className="backdrop-blur-sm bg-green-500/20 rounded-xl p-4 border-l-4 border-green-400/60">
                              <h6 className="font-semibold text-green-800 mb-2 flex items-center">
                                <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                                Positives
                              </h6>
                              <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-line">{summaryJson.positives}</p>
                            </div>
                            
                            <div className="backdrop-blur-sm bg-red-500/20 rounded-xl p-4 border-l-4 border-red-400/60">
                              <h6 className="font-semibold text-red-800 mb-2 flex items-center">
                                <span className="w-2 h-2 bg-red-500 rounded-full mr-2"></span>
                                Negatives
                              </h6>
                              <p className="text-gray-700 text-sm leading-relaxed">{summaryJson.negatives}</p>
                            </div>
                          </div>

                          <div className="backdrop-blur-sm bg-yellow-500/20 rounded-xl p-4 border-l-4 border-yellow-400/60">
                            <h6 className="font-semibold text-yellow-800 mb-2 flex items-center">
                              <span className="w-2 h-2 bg-yellow-500 rounded-full mr-2"></span>
                              Value for Money
                            </h6>
                            <p className="text-gray-700 text-sm leading-relaxed">{summaryJson.value_for_money}</p>
                          </div>

                          <div className="backdrop-blur-sm bg-blue-500/20 rounded-xl p-4 border-l-4 border-blue-400/60">
                            <h6 className="font-semibold text-blue-800 mb-2 flex items-center">
                              <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                              Recommended For
                            </h6>
                            <p className="text-gray-700 text-sm leading-relaxed">{summaryJson.recommended_for}</p>
                          </div>

                          <div className="backdrop-blur-sm bg-purple-500/20 rounded-xl p-4 border-l-4 border-purple-400/60">
                            <h6 className="font-semibold text-purple-800 mb-2 flex items-center">
                              <span className="w-2 h-2 bg-purple-500 rounded-full mr-2"></span>
                              Overall Recommendation
                            </h6>
                            <p className="text-gray-700 text-sm leading-relaxed">{summaryJson.overall_recommendation}</p>
                          </div>

                          {/* Competing Prices Card */}
                          <div className="backdrop-blur-sm bg-gray-200/30 rounded-xl p-4 border-l-4 border-gray-400/60">
                            <h6 className="font-semibold text-gray-800 mb-2 flex items-center">
                              <span className="w-2 h-2 bg-gray-500 rounded-full mr-2"></span>
                              Competing Prices
                            </h6>
                            <p className="text-gray-700 text-sm leading-relaxed">
                              <strong>{data.competetion[0]}</strong><br/>Price:{data.competetion[1]}<br />
                              <strong style={{color:"blue"}}>{data.competetion[2]}</strong>
                            </p>
                          </div>

                        </div>

              ) : (
                <div className="backdrop-blur-sm bg-red-500/20 border border-red-300/30 rounded-xl p-4">
                  <div className="flex items-center">
                    <span className="w-2 h-2 bg-red-500 rounded-full mr-2"></span>
                    <p className="text-sm text-red-600 font-medium">Unable to display summary (invalid JSON).</p>
                  </div>
                </div>
              );
          })()}
        </div>
      )}

      <div className="backdrop-blur-sm bg-gray-500/10 rounded-xl p-4 border border-gray-300/20 mt-4">
        <h5 className="font-medium text-gray-800 mb-2">Related Videos</h5>
        <a
          href={`https://www.youtube.com/results?search_query=${data.product_name}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-blue-600 hover:text-blue-800 hover:underline transition-colors whitespace-pre-line"
        >
          https://www.youtube.com/results?search_query={data.product_name}
        </a>
      </div>
    </div>
  );

  const renderRecommendations = (data) => (
    <div className="space-y-4">
      <div className="text-center mb-4">
        <h3 className="text-lg font-bold text-gray-800 mb-1">{data.title}</h3>
        <div className="text-sm text-gray-600">
          Sorted by {data.sort_criteria === 'highest' ? 'Price (High to Low)' : 
                     data.sort_criteria === 'lowest' ? 'Price (Low to High)' : 'Rating & Value'}
        </div>
      </div>
      
      <div className="grid gap-4">
        {data.products.map((product, index) => renderProductCard(product, index))}
      </div>
    </div>
  );

  const renderBotResponse = () => {
    if (!isBot) return null;

    const data = parseResponse(text);

    switch (data.type) {
      case 'comparison':
        return renderComparisonCard(data);
      
      case 'recommendations':
        return renderRecommendations(data);
      
      case 'price_analysis':
        return renderPriceAnalysis(data);
      
      case 'review_summary':
        return renderReviewSummary(data);
      
      case 'general':
        return (
          <div className="backdrop-blur-lg bg-gradient-to-r from-blue-500/10 to-cyan-500/10 rounded-2xl p-5 border border-blue-300/30 shadow-lg">
            <div className="flex items-start">
              <div className="backdrop-blur-md bg-blue-500/20 rounded-full p-3 mr-4 border border-blue-300/30">
                <Users className="w-5 h-5 text-blue-600" />
              </div>
              <div className="text-gray-700">{data.message}</div>
            </div>
          </div>
        );
      
      case 'error':
        return (
          <div className="backdrop-blur-md bg-red-500/20 border border-red-300/30 rounded-2xl p-4">
            <div className="flex items-center">
              <AlertCircle className="w-5 h-5 text-red-500 mr-2" />
              <span className="text-red-700">{data.message}</span>
            </div>
          </div>
        );
      
      default:
        return (
          <div className="backdrop-blur-lg bg-white/20 rounded-2xl p-5 border border-white/30 shadow-lg">
            <div className="text-gray-200 whitespace-pre-line">{typeof data === 'string' ? data : data.message}</div>
          </div>
        );
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`mb-6 flex ${isBot ? 'justify-start' : 'justify-end'}`}
    >
      <div className={`max-w-[90%] ${isBot ? '' : 'backdrop-blur-lg bg-gradient-to-r from-blue-400/10 to-purple-500/10 border border-white/10 text-white rounded-2xl shadow-lg p-4'}`}>
        {isBot ? (
          <div className="space-y-3">
            {renderBotResponse()}
            <div className="text-right">
              <div className="inline-flex items-center text-xs text-gray-200 backdrop-blur-sm bg-gray-500/10 border border-gray-300/20 px-3 py-1 rounded-full">
                <Clock className="w-3 h-3 mr-1" />
                {formattedTime}
              </div>
            </div>
          </div>
        ) : (
          <div>
            <p className="text-sm mb-2">{text}</p>
            
            {attachment && (
              <div className="mt-2 p-3 backdrop-blur-md bg-blue-600/20 border border-blue-300/30 rounded-xl text-xs flex items-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                </svg>
                <span className="truncate">{attachment.name}</span>
              </div>
            )}
            
            <div className="text-right text-xs mt-2 opacity-75">
              {formattedTime}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}

export default ChatMessage;